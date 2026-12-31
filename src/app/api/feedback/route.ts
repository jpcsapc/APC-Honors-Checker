import { NextRequest, NextResponse } from 'next/server'
import { FEEDBACK_COOLDOWN_MS, cooldownLeft, parseFeedback, type Feedback } from '@/lib/feedback'

// Holds the time when this browser may submit again. It is only set after GitHub accepts
// the feedback, and it works across server instances and deployments. Clearing cookies
// removes it, so a rate limit rule in the Vercel firewall covers abuse (see the README).
const COOLDOWN_COOKIE = 'feedbackCooldown'

// Map feedback types to GitHub labels
const FEEDBACK_TYPE_TO_LABEL: Record<Feedback['feedbackType'], string> = {
  bug: 'bug',
  feature: 'enhancement',
  general: 'question',
}

/** Same message for every failure on our side. The details belong in the server logs. */
const unavailable = () =>
  NextResponse.json(
    { error: "We couldn't send your feedback right now. Please try again later." },
    { status: 503 }
  )

function buildIssueBody({ message, userContext, contactInfo }: Feedback): string {
  return `
${message}

---

### System Information
- **Browser:** ${userContext.browser}
- **OS:** ${userContext.os}
- **Screen Resolution:** ${userContext.screenResolution}
- **Timestamp:** ${userContext.timestamp}

${contactInfo ? `### Contact Information\n${contactInfo}\n` : ''}

---
*This issue was automatically created via the feedback form.*
`
}

export async function POST(request: NextRequest) {
  const feedback = parseFeedback(await request.json().catch(() => null))
  if ('error' in feedback) {
    return NextResponse.json({ error: feedback.error }, { status: 400 })
  }

  const waitMs = cooldownLeft(request.cookies.get(COOLDOWN_COOKIE)?.value)
  if (waitMs > 0) {
    const resetIn = Math.ceil(waitMs / 1000 / 60) // minutes
    return NextResponse.json(
      {
        error: `Please wait ${resetIn} minute${resetIn === 1 ? '' : 's'} before submitting again.`,
        code: 'RATE_LIMIT_EXCEEDED',
        resetIn,
      },
      { status: 429 }
    )
  }

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN
  const GITHUB_OWNER = process.env.GITHUB_OWNER || 'jpcsapc'
  const GITHUB_REPO = process.env.GITHUB_REPO || 'APC-Honors-Checker'

  if (!GITHUB_TOKEN) {
    console.error('Feedback error: GITHUB_TOKEN is not configured')
    return unavailable()
  }

  try {
    const githubResponse = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/issues`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
          'User-Agent': 'APC-Honors-Checker-Feedback-Bot',
        },
        body: JSON.stringify({
          title: `[Feedback] ${feedback.subject}`,
          body: buildIssueBody(feedback),
          labels: [FEEDBACK_TYPE_TO_LABEL[feedback.feedbackType], 'user-feedback'],
        }),
        signal: AbortSignal.timeout(8000),
      }
    )

    if (!githubResponse.ok) {
      console.error('Feedback error: GitHub rejected the issue', githubResponse.status, await githubResponse.text())
      return unavailable()
    }

    const issue: { number: number; html_url: string } = await githubResponse.json()
    console.log(`Feedback submitted: issue #${issue.number}`)

    const response = NextResponse.json({
      success: true,
      issueNumber: issue.number,
      issueUrl: issue.html_url,
      message: 'Feedback submitted successfully',
    })
    response.cookies.set(COOLDOWN_COOKIE, String(Date.now() + FEEDBACK_COOLDOWN_MS), {
      httpOnly: true,
      maxAge: FEEDBACK_COOLDOWN_MS / 1000,
      path: '/api/feedback',
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
    })
    return response
  } catch (error) {
    console.error('Feedback error: could not reach GitHub', error)
    return unavailable()
  }
}
