import { forwardRef } from 'react'
import { Input, InputProps } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AlertCircle } from 'lucide-react'

interface BaseFormFieldProps {
  label: string
  error?: string
  required?: boolean
  hint?: string
}

interface InputFormFieldProps extends BaseFormFieldProps, InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'datetime-local'
}

interface TextareaFormFieldProps extends BaseFormFieldProps {
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  rows?: number
}

interface SelectFormFieldProps extends BaseFormFieldProps {
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  options: { value: string; label: string }[]
}

export const FormInput = forwardRef<HTMLInputElement, InputFormFieldProps>(
  ({ label, error, required, hint, ...props }, ref) => {
    return (
      <div className="space-y-2">
        <Label htmlFor={props.id || props.name}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
        <Input
          ref={ref}
          {...props}
          className={error ? 'border-red-500 focus-visible:ring-red-500' : ''}
          aria-invalid={!!error}
          aria-describedby={error ? `${props.id || props.name}-error` : undefined}
        />
        {hint && !error && (
          <p className="text-sm text-muted-foreground">{hint}</p>
        )}
        {error && (
          <div className="flex items-center gap-2 text-sm text-red-500">
            <AlertCircle className="h-4 w-4" />
            <span id={`${props.id || props.name}-error`}>{error}</span>
          </div>
        )}
      </div>
    )
  }
)

FormInput.displayName = 'FormInput'

export const FormTextarea = forwardRef<HTMLTextAreaElement, TextareaFormFieldProps>(
  ({ label, error, required, hint, ...props }, ref) => {
    return (
      <div className="space-y-2">
        <Label htmlFor={props.placeholder}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
        <Textarea
          ref={ref}
          {...props}
          className={error ? 'border-red-500 focus-visible:ring-red-500' : ''}
          aria-invalid={!!error}
        />
        {hint && !error && (
          <p className="text-sm text-muted-foreground">{hint}</p>
        )}
        {error && (
          <div className="flex items-center gap-2 text-sm text-red-500">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </div>
    )
  }
)

FormTextarea.displayName = 'FormTextarea'

export const FormSelect = ({
  label,
  error,
  required,
  hint,
  options,
  ...props
}: SelectFormFieldProps) => {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Select {...props}>
        <SelectTrigger className={error ? 'border-red-500' : ''}>
          <SelectValue placeholder={props.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint && !error && (
        <p className="text-sm text-muted-foreground">{hint}</p>
      )}
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-500">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
