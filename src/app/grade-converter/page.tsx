"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

interface GradeData {
  apcGrade: number | "R" | "A.W."
  /** null where the APC reference table lists no equivalent */
  otherGrade: number | null
  letterGrade: string | null
  percentageMin: number | null
  percentageMax: number | null
  description: string
}

// Source: APC grading system table (Student Handbook)
const gradeConversionTable: GradeData[] = [
  { apcGrade: 4.0, otherGrade: 1.0, letterGrade: "A", percentageMin: 95, percentageMax: 100, description: "Excellent" },
  { apcGrade: 3.5, otherGrade: 1.25, letterGrade: "A", percentageMin: 91, percentageMax: 94, description: "Very Good" },
  { apcGrade: 3.0, otherGrade: 1.5, letterGrade: "B+", percentageMin: 87, percentageMax: 90, description: "Good" },
  { apcGrade: 2.5, otherGrade: 1.75, letterGrade: "B", percentageMin: 83, percentageMax: 86, description: "Above Satisfactory" },
  { apcGrade: 2.0, otherGrade: 2.0, letterGrade: "B-", percentageMin: 79, percentageMax: 82, description: "Satisfactory" },
  { apcGrade: 1.5, otherGrade: 2.5, letterGrade: "C", percentageMin: 75, percentageMax: 78, description: "Fair" },
  { apcGrade: 1.0, otherGrade: 3.0, letterGrade: "D", percentageMin: 70, percentageMax: 74, description: "Pass" },
  { apcGrade: "R", otherGrade: null, letterGrade: null, percentageMin: 0, percentageMax: 69, description: "Repeat" },
  { apcGrade: 0.0, otherGrade: 5.0, letterGrade: "F", percentageMin: null, percentageMax: null, description: "Fail" },
  { apcGrade: "A.W.", otherGrade: 6.0, letterGrade: null, percentageMin: null, percentageMax: null, description: "Authorized Withdrawal" },
]

const formatApc = (grade: GradeData): string =>
  typeof grade.apcGrade === "number" ? grade.apcGrade.toFixed(1) : grade.apcGrade

const formatOther = (grade: GradeData): string => grade.otherGrade?.toFixed(2) ?? ""

const formatPercentage = (grade: GradeData): string => {
  if (grade.percentageMin === null || grade.percentageMax === null) return ""
  if (grade.apcGrade === "R") return "< 70%"
  return `${grade.percentageMin}–${grade.percentageMax}%`
}

export default function GradeConverterPage() {
  const [apcInput, setApcInput] = useState<string>("")
  const [otherInput, setOtherInput] = useState<string>("")
  const [percentageInput, setPercentageInput] = useState<string>("")
  const [convertedResult, setConvertedResult] = useState<GradeData | null>(null)
  const [inputType, setInputType] = useState<"apc" | "other" | "percentage" | null>(null)

  const findGradeByAPC = (input: string): GradeData | null => {
    if (input === "R") return gradeConversionTable.find((row) => row.apcGrade === "R") ?? null
    if (input === "A.W." || input === "A.W" || input === "AW") {
      return gradeConversionTable.find((row) => row.apcGrade === "A.W.") ?? null
    }

    const grade = parseFloat(input)
    if (isNaN(grade) || grade < 0 || grade > 4.0) return null

    // Find exact match or closest match
    let closest: GradeData | null = null
    let closestDiff = Infinity

    for (const row of gradeConversionTable) {
      if (typeof row.apcGrade === "number") {
        const diff = Math.abs(row.apcGrade - grade)
        if (diff < closestDiff) {
          closestDiff = diff
          closest = row
        }
      }
    }

    return closest
  }

  const findGradeByOther = (grade: number): GradeData | null => {
    // Beyond 3.00 only 5.00 (Fail) and 6.00 (A.W.) exist, so never round to a neighbour there
    if (grade > 3.0) return gradeConversionTable.find((row) => row.otherGrade === grade) ?? null
    if (isNaN(grade) || grade < 1.0) return null

    // Find exact match or closest match
    let closest: GradeData | null = null
    let closestDiff = Infinity

    for (const row of gradeConversionTable) {
      if (row.otherGrade === null) continue
      const diff = Math.abs(row.otherGrade - grade)
      if (diff < closestDiff) {
        closestDiff = diff
        closest = row
      }
    }

    return closest
  }

  const findGradeByPercentage = (percentage: number): GradeData | null => {
    return gradeConversionTable.find((row) =>
      row.percentageMin !== null && row.percentageMax !== null &&
      percentage >= row.percentageMin && percentage <= row.percentageMax
    ) ?? null
  }

  const handleApcConvert = () => {
    const result = findGradeByAPC(apcInput)
    setConvertedResult(result)
    setInputType("apc")
    if (result) {
      setOtherInput(formatOther(result))
      setPercentageInput(formatPercentage(result))
    }
  }

  const handleOtherConvert = () => {
    const result = findGradeByOther(parseFloat(otherInput))
    setConvertedResult(result)
    setInputType("other")
    if (result) {
      setApcInput(formatApc(result))
      setPercentageInput(formatPercentage(result))
    }
  }

  const handlePercentageConvert = () => {
    const percentage = parseFloat(percentageInput)
    if (isNaN(percentage)) {
      setConvertedResult(null)
      return
    }
    const result = findGradeByPercentage(percentage)
    setConvertedResult(result)
    setInputType("percentage")
    if (result) {
      setApcInput(formatApc(result))
      setOtherInput(formatOther(result))
    }
  }

  const clearAll = () => {
    setApcInput("")
    setOtherInput("")
    setPercentageInput("")
    setConvertedResult(null)
    setInputType(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header title="Grade Converter" backHref="/" />

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-16">
        {/* Hero — left-aligned with accent bar */}
        <section className="mb-10 pl-6 border-l-[3px] border-primary">
          <h1 className="text-4xl font-medium tracking-tight text-foreground leading-tight">
            Grade Converter
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Convert between APC grade points, other schools&apos; grade points, and percentage grades.
          </p>
        </section>

        {/* Converter Section */}
        <div className="max-w-5xl mx-auto mb-16">
          <Card>
            <CardHeader>
              <CardTitle>Convert Your Grade</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                {/* APC Grade Input */}
                <div className="space-y-2">
                  <Label htmlFor="apcInput">APC Grade (0.0 - 4.0, R, A.W.)</Label>
                  <Input
                    id="apcInput"
                    type="text"
                    placeholder="e.g., 3.5 or R"
                    value={apcInput}
                    onChange={(e) => {
                      const value = e.target.value.toUpperCase()
                      // Allow only numbers 0-4, decimals, R, and A.W. (including while typing it)
                      if (value === '' || value === 'R' || /^A\.?(W\.?)?$/.test(value) || /^[0-4](\.\d{0,2})?$/.test(value)) {
                        setApcInput(value)
                      }
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleApcConvert()}
                    autoComplete="off"
                  />
                  <Button 
                    onClick={handleApcConvert} 
                    className="w-full"
                    variant="outline"
                  >
                    Convert from APC
                  </Button>
                </div>

                {/* Other School Grade Input */}
                <div className="space-y-2">
                  <Label htmlFor="otherInput">Other School&apos;s Grade (1.0 - 6.0)</Label>
                  <Input
                    id="otherInput"
                    type="text"
                    placeholder="e.g., 1.25"
                    value={otherInput}
                    onChange={(e) => {
                      const value = e.target.value
                      // Allow only numbers 1-6 with decimals
                      if (value === '' || /^[1-6](\.\d{0,2})?$/.test(value)) {
                        setOtherInput(value)
                      }
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleOtherConvert()}
                    autoComplete="off"
                  />
                  <Button 
                    onClick={handleOtherConvert} 
                    className="w-full"
                    variant="outline"
                  >
                    Convert from Other School
                  </Button>
                </div>

                {/* Percentage Input */}
                <div className="space-y-2">
                  <Label htmlFor="percentageInput">Percentage (0 - 100)</Label>
                  <Input
                    id="percentageInput"
                    type="text"
                    placeholder="e.g., 95"
                    value={percentageInput}
                    onChange={(e) => {
                      const value = e.target.value
                      // Allow only numbers 0-100
                      if (value === '' || (/^\d{0,3}$/.test(value) && parseInt(value || '0') <= 100)) {
                        setPercentageInput(value)
                      }
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handlePercentageConvert()}
                    autoComplete="off"
                  />
                  <Button 
                    onClick={handlePercentageConvert} 
                    className="w-full"
                    variant="outline"
                  >
                    Convert from %
                  </Button>
                </div>
              </div>

              {/* Conversion Result */}
              {convertedResult && (
                <div className="mt-8 p-6 bg-muted/50 rounded-lg border-2 border-primary/20">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Conversion Result</h3>
                      <p className="text-sm text-muted-foreground">
                        Based on {inputType === "apc" ? "APC" : inputType === "other" ? "Other School" : "Percentage"} grade input
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={clearAll}>
                      Clear
                    </Button>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">APC Grade</p>
                        <p className="text-3xl font-bold">{formatApc(convertedResult)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Other School&apos;s Grade</p>
                        <p className="text-3xl font-bold">{formatOther(convertedResult) || "—"}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Percentage Range</p>
                        <p className="text-3xl font-bold">
                          {formatPercentage(convertedResult) || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Description</p>
                        <p className="text-2xl font-bold text-foreground">
                          {convertedResult.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Comparison Chart */}
        <div className="max-w-6xl mx-auto">
          <p className="text-xs text-muted-foreground mb-2 italic">
            * Based on Asia Pacific College&apos;s Student Handbook
          </p>
          <Card>
            <CardHeader>
              <CardTitle>Grade Conversion Reference Chart</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-border">
                      <th className="text-left p-3 font-semibold">APC Grade</th>
                      <th className="text-left p-3 font-semibold">Other School&apos;s Grade</th>
                      <th className="text-left p-3 font-semibold">Percentage</th>
                      <th className="text-left p-3 font-semibold">Letter Grade</th>
                      <th className="text-left p-3 font-semibold">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gradeConversionTable.map((grade, index) => (
                      <tr 
                        key={index} 
                        className="border-b border-border hover:bg-muted/50 transition-colors"
                      >
                        <td className="p-3 font-medium">{formatApc(grade)}</td>
                        <td className="p-3 font-medium">{formatOther(grade) || "—"}</td>
                        <td className="p-3">
                          {formatPercentage(grade) || "—"}
                        </td>
                        <td className="p-3 font-medium">{grade.letterGrade ?? "—"}</td>
                        <td className="p-3">
                          <span className="font-semibold text-foreground">
                            {grade.description}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

      </main>
      <Footer />
    </div>
  )
}
