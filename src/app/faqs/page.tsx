"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { BookOpen } from "lucide-react"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

export default function FAQPage() {
  const faqSections = [
    {
      title: "GPA & Academic Calculations",
      // icon: "📊",
      items: [
        {
          question: "How do I calculate my GPA?",
          answer: "Multiply each course grade by its credit units, add the results, and divide by the total units. For example: (3.5 × 3) + (4.0 × 3) + (3.0 × 3) = 31.5, and 31.5 ÷ 9 = 3.50. Courses with an R grade are left out completely, including their units. A 0.0 still counts. (APC Student Handbook, pages 37-39)"
        },
        {
          question: "How do I calculate my cumulative GPA?",
          answer: "Your cumulative GPA (CGPA) is computed the same way as your term GPA, but with all the courses you have taken at APC. It is not the average of your yearly GPAs, because terms with more units count more. (APC Student Handbook, page 38)"
        },
        {
          question: "What happens if I fail a course?",
          answer: "A 0.0 counts in your GPA and disqualifies you from graduation honors (page 48). An R means you need to repeat the course. It does not count in your GPA, but the number of R grades is limited for honors. If your CGPA is below 1.25 at the end of the academic year, you will be placed on academic probation (page 39). Ask the registrar about your own situation."
        },
        {
          question: "Will my NATSER courses (NATSER1 and NATSER2) be included in my GPA calculation?",
          answer: "No. NATSER1 and NATSER2 are not included in your term GPA or CGPA. (APC Student Handbook, page 39)"
        },
        {
          question: "What does the calculator follow when the handbook is not clear?",
          answer: (
            <div className="space-y-3 text-sm">
              <p>
                The calculators follow the{" "}
                <a href="https://apc.edu.ph/wp-content/uploads/2024/09/Student-Handbook-2024_v2.pdf" target="_blank" rel="noopener noreferrer" className="text-primary underline">2024 APC Student Handbook</a>
                , the latest one on the APC website. It leaves a few details open, so this is how the site handles them:
              </p>
              <div className="space-y-2 mt-2 leading-relaxed">
                <p>• <strong>NG grades:</strong> The handbook treats NG as a requirement you still need to complete (page 43). It is left out of your GPA until you enter the final grade.</p>
                <p>• <strong>P (Pass) grades:</strong> P has no points in the grading table (page 37), so it is left out of your GPA.</p>
                <p>• <strong>36 units for the Honors List:</strong> The handbook asks for 36 &ldquo;units of load&rdquo; (page 45), so subjects with R, NG and P grades still count toward it.</p>
                <p>• <strong>Credited courses:</strong> The handbook does not say if they are part of the CGPA. Only the subjects you enter are counted.</p>
              </div>
              <p>Your results here are estimates. APC decides your official GPA and honors.</p>
            </div>
          )
        }
      ]
    },
    {
      title: "Academic Honors & Recognition",
      // icon: "🏆",
      items: [
        {
          question: "What is the difference between graduation honors and the Honors List?",
          answer: "Graduation honors, such as Cum Laude, are based on your CGPA for your entire stay at APC (page 48). The Honors List is released at the end of every academic year and is based on your grades for that year only (pages 44-45)."
        },
        {
          question: "How do I get on the Honors List?",
          answer: "The 2024 APC Student Handbook has a yearly Honors List instead of a Dean's List. For each academic year, you need a GPA of 3.0 or higher, at least 36 units, and no more than two R grades. (APC Student Handbook, pages 44-45)"
        },
        {
          question: "Can I graduate with honors if I transfer credits?",
          answer: "Yes, as long as you completed at least 70% of the courses in your curriculum at APC and meet the other requirements (page 48). The handbook does not say how credited courses affect your CGPA, so the calculator only uses the subjects you enter."
        },
        {
          question: "What are the criteria for College Latin Honors and Academic Distinction at graduation?",
          answer: (
            <div className="space-y-4">
              <p>
                As per Section 4.2.2 of the APC Student Handbook, undergraduate students may be awarded academic honors upon graduation based on their Cumulative GPA (CGPA) and specific academic standing requirements:
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                <div className="p-3.5 bg-background rounded-lg border text-center">
                  <h4 className="font-semibold text-foreground text-sm mb-1">Summa Cum Laude</h4>
                  <p className="text-[10px] text-muted-foreground uppercase">CGPA of</p>
                  <p className="text-base font-bold text-primary">3.80 - 4.00</p>
                </div>
                <div className="p-3.5 bg-background rounded-lg border text-center">
                  <h4 className="font-semibold text-foreground text-sm mb-1">Magna Cum Laude</h4>
                  <p className="text-[10px] text-muted-foreground uppercase">CGPA of</p>
                  <p className="text-base font-bold text-primary">3.60 - 3.79</p>
                </div>
                <div className="p-3.5 bg-background rounded-lg border text-center">
                  <h4 className="font-semibold text-foreground text-sm mb-1">Cum Laude</h4>
                  <p className="text-[10px] text-muted-foreground uppercase">CGPA of</p>
                  <p className="text-base font-bold text-primary">3.40 - 3.59</p>
                </div>
                <div className="p-3.5 bg-background rounded-lg border text-center">
                  <h4 className="font-semibold text-foreground text-sm mb-1">Academic Distinction</h4>
                  <p className="text-[10px] text-muted-foreground uppercase">CGPA of</p>
                  <p className="text-base font-bold text-primary">3.00 - 3.39</p>
                </div>
              </div>
              <div className="space-y-2 mt-2 text-xs text-muted-foreground leading-relaxed">
                <p>⚠️ <strong>Failing Grades:</strong> Any historical failing grade (0.0) in any course permanently disqualifies you from honors eligibility.</p>
                <p>🔄 <strong>Repeats:</strong> You must have no more than six (6) repeats (&ldquo;R&rdquo; grades) throughout your entire stay at APC.</p>
                <p>📍 <strong>Residency:</strong> At least 70% of the courses in your curriculum must be completed at Asia Pacific College.</p>
                <p>✂️ <strong>Rounding:</strong> The CGPA is computed to four decimal places, then rounded to two (e.g., 3.7950 becomes 3.80, while 3.7949 becomes 3.79). (page 38)</p>
              </div>
            </div>
          )
        },
        {
          question: "How does the interactive Graduation Honors Checklist work?",
          answer: (
            <div className="space-y-3 text-sm">
              <p>
                The college honors page contains a checklist card directly below the Overall GPA card to help you track auxiliary graduation requirements:
              </p>
              <div className="space-y-2 mt-2 leading-relaxed">
                <p>• <strong>In Lite Mode:</strong> Since individual course tables aren&apos;t present, you manually toggle the checklist (residency, no-fails, repeats limit) to verify eligibility.</p>
                <p>• <strong>In Full Mode:</strong> The tool automatically scans your term tables to detect failing grades (0.0) and counts your repeated (R) courses, while allowing you to manually toggle the residency checkbox.</p>
              </div>
            </div>
          )
        },
        {
          question: "How does the JSON Grade Import work, and how does it handle duplicates?",
          answer: (
            <div className="space-y-3 text-sm">
              <p>
                You can upload an exported JSON file containing your academic history. The import system processes the grades as follows:
              </p>
              <div className="space-y-2 mt-2 leading-relaxed">
                <p>• <strong>Deduplication:</strong> In case of duplicates (such as midterm drafts versus final grades), the system compares the <code>period_id</code> fields and automatically retains the final signed grade (<code>period_id: 6</code>) over the midterm draft (<code>period_id: 5</code>).</p>
                <p>• <strong>Midterm grades:</strong> If a term is still ongoing, its midterm grades are used for now. The summary names those subjects, because your GPA and honors may change once the final grades are posted.</p>
                <p>• <strong>Mapping:</strong> The import automatically maps your school years to Year 1, Year 2, and so on, and switches to Full Mode to show your complete list of courses. A summary tells you how many subjects were imported and lists any that were left out.</p>
              </div>
            </div>
          )
        },
        {
          question: "Why does Year 4 have a customized internship eligibility status?",
          answer: (
            <p className="text-sm leading-relaxed">
              During Year 4, students typically undergo internships and thesis work, resulting in fewer credit units than in other years. To prevent unfair disqualification at the year-level, if Year 4 has fewer than 36 units, the checklist marks it with a specialized status: <strong>&ldquo;You&apos;re on internship mode, see you on Grad!&rdquo;</strong>, and you remain fully eligible for graduation honors.
            </p>
          )
        }
      ]
    },
    {
      title: "JSON Grades Import Guide",
      items: [
        {
          question: "How do I get my JSON grades from the APC portal?",
          answer: (
            <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
              <p>
                To import your grades automatically instead of typing them manually, you can extract your academic record from the official APC Grades Viewer by following these simple steps:
              </p>
              <div className="space-y-3 mt-3">
                <div className="flex gap-3 items-start">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">1</span>
                  <div>
                    <strong className="text-foreground">Log in to the portal:</strong>
                    <p className="mt-0.5">Open your web browser, go to <a href="https://rams.apc.edu.ph/gradesviewer" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">RAMS Grades Viewer</a>, and log in with your credentials.</p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">2</span>
                  <div>
                    <strong className="text-foreground">Open Developer Tools:</strong>
                    <p className="mt-0.5">Press <kbd className="px-1.5 py-0.5 text-[11px] bg-muted border rounded">F12</kbd> (or right-click anywhere on the page and select <strong className="text-foreground">Inspect</strong>) to open the browser developer tools.</p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">3</span>
                  <div>
                    <strong className="text-foreground">Locate the Network request:</strong>
                    <p className="mt-0.5">Go to the <strong className="text-foreground">Network</strong> tab and click on the <strong className="text-foreground">Fetch/XHR</strong> filter. Reload the page (<kbd className="px-1.5 py-0.5 text-[11px] bg-muted border rounded">Ctrl + R</kbd> or <kbd className="px-1.5 py-0.5 text-[11px] bg-muted border rounded">⌘ + R</kbd>) if the list is empty.</p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">4</span>
                  <div>
                    <strong className="text-foreground">Copy the response:</strong>
                    <p className="mt-0.5">Look for a request named <strong className="text-foreground">gradesviewer</strong> (or similar JSON files). Click it, open the <strong className="text-foreground">Response</strong> tab, select all content (<kbd className="px-1.5 py-0.5 text-[11px] bg-muted border rounded">Ctrl + A</kbd>), and copy it.</p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">5</span>
                  <div>
                    <strong className="text-foreground">Save as a JSON file:</strong>
                    <p className="mt-0.5">Create a new text file on your computer (using Notepad, TextEdit, etc.), paste the copied contents, and save the file with a name ending in <strong className="text-foreground">.json</strong> (e.g., <code>grades.json</code>).</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-1 bg-muted/30 border border-border rounded-lg overflow-hidden">
                <p className="text-xs text-muted-foreground px-3 py-2 bg-muted/60 font-medium">Developer Tools Network Tab Reference:</p>
                {/* eslint-disable-next-line @next/next/no-img-element -- static screenshot, no optimization needed */}
                <img 
                  src="/grades-json-instruction.png" 
                  alt="RAMS gradesviewer response in browser developer tools Network tab"
                  className="w-full h-auto object-cover border-t border-border"
                />
              </div>
            </div>
          )
        }
      ]
    },
    {
      title: "Senior High School (SHS) Inquiries",
      items: [
        {
          question: "What are the criteria for Senior High School Academic Excellence Awards?",
          answer: (
            <div className="space-y-4">
              <p>
                As per DepEd Order No. 36, s. 2016 (Policy Guidelines on Awards and Recognition for the K to 12 Basic Education Program) and Asia Pacific College Student Handbook, Academic Excellence Awards are given to students who have attained a General Average of at least 88.00 and no grade lower than 85.00 in all subject areas.
              </p>
              <div className="grid md:grid-cols-3 gap-4 mt-2">
                <div className="p-3.5 bg-background rounded-lg border text-center">
                  <h4 className="font-semibold text-foreground text-sm mb-1">With Highest Honors</h4>
                  <p className="text-xs text-muted-foreground">General Average of</p>
                  <p className="text-lg font-bold text-primary">97.00 - 100.00</p>
                </div>
                <div className="p-3.5 bg-background rounded-lg border text-center">
                  <h4 className="font-semibold text-foreground text-sm mb-1">With High Honors</h4>
                  <p className="text-xs text-muted-foreground">General Average of</p>
                  <p className="text-lg font-bold text-primary">93.00 - 96.99</p>
                </div>
                <div className="p-3.5 bg-background rounded-lg border text-center">
                  <h4 className="font-semibold text-foreground text-sm mb-1">With Honors</h4>
                  <p className="text-xs text-muted-foreground">General Average of</p>
                  <p className="text-lg font-bold text-primary">88.00 - 92.99</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground italic mt-2">
                * Note: All awards require a Final Subject Grade of 85.00 or higher in all subjects. Grade 12 students are evaluated for graduation honors, while Grade 11 students are evaluated for year-level academic excellence.
              </p>
            </div>
          )
        },
        {
          question: "How is the Physical Education (PE) Grade computed in Senior High School?",
          answer: (
            <div className="space-y-3">
              <p>
                Unlike regular subjects, Physical Education (PE) is computed as <strong>one subject only</strong> for the entire Senior High School program. It is graded using the formula suggested by the registrar:
              </p>
              <div className="bg-muted/50 p-4 rounded-lg space-y-2 border text-sm max-w-lg">
                <p><strong>Midterm Grade</strong> = (PE 1 Final Grade + PE 2 Final Grade) / 2</p>
                <p><strong>Endterm Grade</strong> = (PE 3 Final Grade + PE 4 Final Grade) / 2</p>
                <p><strong>Final PE Grade</strong> = (Midterm Grade + Endterm Grade) / 2</p>
              </div>
              <p className="text-xs text-muted-foreground italic mt-2">
                * Note: The final PE grade is counted as 1 of the 31 subjects of SHS.
              </p>
            </div>
          )
        },
        {
          question: "What is the difference between Lite Mode and Strict Grades Mode in the SHS Calculator?",
          answer: (
            <div className="space-y-3 text-sm">
              <p>
                The Senior High School calculator provides two modes of grade estimation:
              </p>
              <div className="space-y-3 mt-2">
                <div className="p-3.5 bg-background rounded-lg border">
                  <h4 className="font-semibold text-foreground text-sm mb-1 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500"></span> Lite Mode
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    A quick estimator where you input your term averages directly. Note that this calculation may not be fully accurate, as the actual graduation honors policy calculates the direct average of all individual subject grades.
                  </p>
                </div>
                <div className="p-3.5 bg-background rounded-lg border">
                  <h4 className="font-semibold text-foreground text-sm mb-1 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-primary"></span> Strict Grades Mode
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    The official and precise calculation method. It calculates the overall General Average using the direct average of all individual final grades of all subjects taken across Grade 11 and Grade 12 (including PE Final Grade as one subject). Under this mode, individual term averages and year-level averages do not determine graduation honors.
                  </p>
                </div>
              </div>
            </div>
          )
        }
      ]
    },
    {
      title: "Academic Standing & Policies",
      // icon: "📋",
      items: [
        {
          question: "How do I check my academic standing?",
          answer: "You can check your academic standing through your student portal or by consulting with your academic advisor. The standing is usually updated after each semester."
        },
        {
          question: "What is academic probation?",
          answer: "Academic probation is a warning status given to students whose GPA falls below the minimum requirement (usually 2.0). Students on probation must improve their grades to avoid suspension."
        },
        {
          question: "How often should I check my GPA?",
          answer: "It's recommended to check your GPA after each semester to track your academic progress and ensure you're on track to meet your goals."
        }
      ]
    },
    {
      title: "Academic Support & Resources",
      // icon: "🎓",
      items: [
        {
          question: "What resources are available for academic support?",
          answer: "Most institutions offer tutoring services, academic advising, study groups, and writing centers. Contact your student services office for available resources."
        }
      ]
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header title="Frequently Asked Questions" backHref="/" />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-16">
        {/* Hero — left-aligned with accent bar */}
        <section className="mb-12 pl-6 border-l-[3px] border-primary">
          <h1 className="text-4xl font-medium tracking-tight text-foreground leading-tight">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Find answers to common questions about academic calculations, honor rules, and student guidelines.
          </p>
        </section>

        {/* Student Handbook Link Callout */}
        <div className="mb-12 p-5 bg-card border border-border rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex gap-3">
            <BookOpen className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-foreground text-sm">APC Student Handbook</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                For official guidelines and policies, refer to the handbook. Calculations start from page 45, section 4.2.
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <a 
              href="https://apc.edu.ph/wp-content/uploads/2024/09/Student-Handbook-2024_v2.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-transform rounded-md"
            >
              View Student Handbook (PDF)
            </a>
          </div>
        </div>

        {/* FAQ Sections */}
        <div className="space-y-12">
          {faqSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="space-y-6">
              {/* Section Header */}
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-semibold text-foreground">
                  {section.title}
                </h2>
              </div>

              {/* Divider */}
              <div className="border-b border-border mb-3"></div>

              {/* Section Accordion */}
              <Accordion
                type="multiple"
                className="w-full"
              >
                {section.items.map((item, itemIndex) => (
                  <AccordionItem key={itemIndex} value={`section-${sectionIndex}-item-${itemIndex}`}>
                    <AccordionTrigger className="text-left">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>

      </main>
      <Footer />
    </div>
  )
} 