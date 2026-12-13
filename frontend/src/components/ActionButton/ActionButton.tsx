import type { ComponentPropsWithRef } from 'react'
import { Link, type LinkProps } from 'react-router'

import './ActionButton.css'

const variants = {
  primary: 'access-button',
  secondary: 'secondary-button'
} as const

interface Appearance {
  variant?: keyof typeof variants
}

function actionClassName(variant: Appearance['variant'], className?: string) {
  if (!variant) return className
  return className ? `${variants[variant]} ${className}` : variants[variant]
}

export function ActionButton({
  type = 'button',
  variant,
  className,
  ...props
}: ComponentPropsWithRef<'button'> & Appearance) {
  return <button {...props} type={type} className={actionClassName(variant, className)} />
}

export function ActionLink({ variant, className, ...props }: LinkProps & Appearance) {
  return <Link {...props} className={actionClassName(variant, className)} />
}
