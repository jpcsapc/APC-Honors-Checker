'use client';
import * as React from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from "@/lib/utils"
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { honorPoints, isGradeInput, isNatSer, isUnknownGrade, officialGpa, summarizeGrades } from '@/lib/grades';

interface RowData {
  subjectCode: string;
  unit: number;
  grade: string;
  honorPoints: number;
}

// Shared by the header, subject and total rows so the columns line up
const COLUMNS = 'grid grid-cols-[2fr_0.8fr_0.9fr_1.1fr_1rem] gap-1.5 sm:gap-2';
const CELL = 'px-2 sm:px-3 lg:px-2 xl:px-3';

interface TermTableProps {
  term: string;
  onStatsChange?: (term: string, rows: RowData[]) => void;
  initialRows?: RowData[];
  onEdge?: (direction: "up" | "down" | "left" | "right", fromTerm: string, fromRow: number, fromCol: number) => void;
}

// Keeps what was typed (such as "1.") while the row stores the number
function UnitInput({ unit, onUnitChange, ...props }: { unit: number; onUnitChange: (unit: number) => void } & Omit<React.ComponentProps<typeof Input>, 'value' | 'onChange'>) {
  const [draft, setDraft] = useState('');
  const value = (parseFloat(draft) || 0) === unit ? draft : String(unit || '');

  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      placeholder="0"
      value={value}
      onChange={(e) => {
        const next = e.target.value;
        if (/^\d*\.?\d*$/.test(next)) {
          setDraft(next);
          onUnitChange(parseFloat(next) || 0);
        }
      }}
    />
  );
}

export function TermTable({ term, onStatsChange, initialRows, onEdge }: TermTableProps) {
  const [rows, setRows] = useState<RowData[]>(() => {
    if (initialRows) {
      return initialRows;
    }
    return Array(4).fill(null).map(() => ({
      subjectCode: '',
      unit: 0,
      grade: '',
      honorPoints: 0
    }));
  });

  // Track if this component is actively being edited to prevent initialRows updates
  const isEditingRef = useRef(false);
  const lastInitialRowsRef = useRef(initialRows);

  useEffect(() => {
    // Only update from initialRows if we're not actively editing AND the data actually changed
    if (initialRows && !isEditingRef.current && initialRows !== lastInitialRowsRef.current) {
      setRows(initialRows);
      lastInitialRowsRef.current = initialRows;
    }
  }, [initialRows]);

  // Debounce timer ref to prevent excessive parent updates
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced stats change notification (only notify parent after typing stops)
  useEffect(() => {
    if (onStatsChange) {
      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      
      // Set new timer - notify parent after 300ms of no changes (increased from 150ms)
      debounceTimerRef.current = setTimeout(() => {
        onStatsChange(term, rows);
      }, 300);
    }

    // Cleanup
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [rows, term, onStatsChange]);

  // Memoize totals calculation to avoid recalculating on every render
  const totals = useMemo(() => {
    const summary = summarizeGrades(rows);

    return {
      creditTotal: summary.gpaUnits,
      honorPointsTotal: summary.honorPoints,
      gpa: officialGpa(summary.honorPoints, summary.gpaUnits).toFixed(2),
    };
  }, [rows]);

  const hasUnknownGrade = rows.some(row => isUnknownGrade(row.grade));

  const updateRow = useCallback((index: number, field: keyof RowData, value: string | number) => {
    isEditingRef.current = true; // Mark as editing
    setRows(prevRows => {
      const newRows = [...prevRows];
      newRows[index] = { ...newRows[index], [field]: value } as RowData;

      // Recalculate honor points for this row
      if (field === 'grade' || field === 'unit' || field === 'subjectCode') {
        newRows[index].honorPoints = honorPoints(newRows[index]);
      }

      return newRows;
    });
    
    // Reset editing flag after a delay
    setTimeout(() => {
      isEditingRef.current = false;
    }, 500);
  }, []);

  const addRow = useCallback(() => {
    if (rows.length < 10) {
      setRows(prev => [...prev, {
        subjectCode: '',
        unit: 0,
        grade: '',
        honorPoints: 0
      }] as RowData[]);
    }
  }, [rows.length]);

  const removeRow = useCallback((index: number) => {
    if (rows.length > 1) {
      setRows(prev => prev.filter((_, i) => i !== index));
    }
  }, [rows.length]);

  // Handle arrow key navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, rowIndex: number, colIndex: number) => {
    // Only handle arrow keys
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      return;
    }

    e.preventDefault();

    let newRowIndex = rowIndex;
    let newColIndex = colIndex;

    switch (e.key) {
      case 'ArrowUp':
        if (rowIndex > 0) {
          newRowIndex = rowIndex - 1;
          const cellId = `cell-${term}-${newRowIndex}-${colIndex}`;
          const targetInput = document.getElementById(cellId) as HTMLInputElement;
          if (targetInput) {
            targetInput.focus();
            targetInput.select();
          }
        } else if (onEdge) {
          // At top edge, try to go to table above
          onEdge('up', term, rowIndex, colIndex);
        }
        return;

      case 'ArrowDown':
        if (rowIndex < rows.length - 1) {
          newRowIndex = rowIndex + 1;
          const cellId = `cell-${term}-${newRowIndex}-${colIndex}`;
          const targetInput = document.getElementById(cellId) as HTMLInputElement;
          if (targetInput) {
            targetInput.focus();
            targetInput.select();
          }
        } else if (onEdge) {
          // At bottom edge, try to go to table below
          onEdge('down', term, rowIndex, colIndex);
        }
        return;

      case 'ArrowLeft':
        if (colIndex > 0) {
          newColIndex = colIndex - 1;
          const cellId = `cell-${term}-${rowIndex}-${newColIndex}`;
          const targetInput = document.getElementById(cellId) as HTMLInputElement;
          if (targetInput) {
            targetInput.focus();
            targetInput.select();
          }
        } else if (onEdge) {
          // At left edge, try to go to table on the left
          onEdge('left', term, rowIndex, colIndex);
        }
        return;

      case 'ArrowRight':
        if (colIndex < 2) { // Max is column 2 (Grade column)
          newColIndex = colIndex + 1;
          const cellId = `cell-${term}-${rowIndex}-${newColIndex}`;
          const targetInput = document.getElementById(cellId) as HTMLInputElement;
          if (targetInput) {
            targetInput.focus();
            targetInput.select();
          }
        } else if (onEdge) {
          // At right edge, try to go to table on the right
          onEdge('right', term, rowIndex, colIndex);
        }
        return;
    }
  };

  return (
    <Card className="shadow-md min-w-[250px] flex flex-col">
      <CardContent className="flex flex-col px-4 sm:px-6 lg:px-4 xl:px-6">
        <h2 className="text-lg font-semibold mb-2">{term}</h2>
        <div className={cn(COLUMNS, "text-sm font-medium mb-2")}>
          <span>Subject Code</span>
          <span>Unit</span>
          <span>Grade</span>
          <span>Honor Pts</span>
        </div>

        <div>
          {rows.map((row, i) => {
            const isNatSerRow = isNatSer(row.subjectCode);
            const natSerClassName = 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400';

            return (
              <div key={i} className={cn(
                COLUMNS,
                "mb-1 items-center",
                isNatSerRow && "opacity-60"
              )}>
                {/* Subject Code Input */}
                <Input
                  id={`cell-${term}-${i}-0`}
                  placeholder="Code"
                  value={row.subjectCode}
                  onChange={(e) => updateRow(i, 'subjectCode', e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, i, 0)}
                  type="text"
                  className={cn(CELL, isNatSerRow && natSerClassName)}
                />

                {/* Editable Unit Input */}
                <UnitInput
                  id={`cell-${term}-${i}-1`}
                  unit={row.unit}
                  onUnitChange={(unit) => updateRow(i, 'unit', unit)}
                  onKeyDown={(e) => handleKeyDown(e, i, 1)}
                  className={cn(CELL, isNatSerRow && natSerClassName)}
                />

                {/* Grade Input */}
                <Input
                  id={`cell-${term}-${i}-2`}
                  placeholder="3.5"
                  value={row.grade}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (isGradeInput(value)) {
                      updateRow(i, 'grade', value);
                    }
                  }}
                  onKeyDown={(e) => handleKeyDown(e, i, 2)}
                  type="text"
                  autoComplete="off"
                  aria-invalid={isUnknownGrade(row.grade)}
                  className={cn(CELL, isNatSerRow && natSerClassName, isUnknownGrade(row.grade) && "border-red-500 text-red-500")}
                />

                {/* Honor Points (readonly) */}
                <div>
                  {isNatSerRow ? (
                    <Input
                      value="N/A"
                      readOnly
                      disabled
                      className={cn(CELL, natSerClassName, "pointer-events-none")}
                      tabIndex={-1}
                    />
                  ) : (
                    <Input
                      placeholder="0.00"
                      value={honorPoints(row).toFixed(2)}
                      readOnly
                      disabled
                      className={cn(CELL, "bg-gray-100 dark:bg-gray-800 pointer-events-none cursor-not-allowed")}
                      tabIndex={-1}
                    />
                  )}
                </div>

                {/* Remove Row Button */}
                <button
                  onClick={() => removeRow(i)}
                  disabled={rows.length <= 1}
                  className="text-red-500 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                  title="Remove row"
                  tabIndex={-1}
                >
                  ×
                </button>
              </div>
            )
          })}
        </div>

        {hasUnknownGrade && (
          <p className="text-xs text-red-500 mt-1">
            Grades in red aren&apos;t on the APC scale, so they aren&apos;t counted.
          </p>
        )}

        {/* Totals + Add Row */}
        <div className="mt-2 pt-2">
          {/* Totals Row */}
          <div className="border-t-2 border-gray-300 pt-2 pb-6 dark:border-gray-700">
            <div className={cn(COLUMNS, "text-sm font-semibold")}>
              <span className="text-gray-600 dark:text-gray-300">TOTAL</span>
              <span className="text-gray-900 dark:text-gray-100">{totals.creditTotal}</span>
              <span className="text-gray-600 dark:text-gray-300">GPA: {totals.gpa}</span>
              <span className="text-gray-900 dark:text-gray-100">{totals.honorPointsTotal.toFixed(2)}</span>
              <span></span>
            </div>
          </div>

          {/* Add Subject Button */}
          <div className="flex justify-center">
            <button
              onClick={addRow}
              disabled={rows.length >= 10}
              className="text-foreground hover:text-foreground disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium px-3 py-1 border border-border rounded hover:bg-muted disabled:hover:bg-transparent transition-colors"
            >
              + Add Subject {rows.length >= 10 && "(Max 10)"}
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
