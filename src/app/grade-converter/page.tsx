"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import {
  findGradeByAPC,
  findGradeByOther,
  findGradeByPercentage,
  formatApc,
  formatOther,
  formatPercentage,
  gradeConversionTable,
  type GradeData,
} from "@/lib/grade-converter"

export default function GradeConverterPage() {
  const [apcInput, setApcInput] = useState<string>("")
  const [otherInput, setOtherInput] = useState<string>("")
  const [percentageInput, setPercentageInput] = useState<string>("")
  const [convertedResult, setConvertedResult] = useState<GradeData | null>(null)
  const [inputType, setInputType] = useState<"apc" | "other" | "percentage" | null>(null)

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
