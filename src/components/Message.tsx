type MessageProps = {
  children: string
  type?: 'success' | 'error' | 'info'
}

export function Message({ children, type = 'info' }: MessageProps) {
  const alertClass = {
    success: 'alert alert-success',
    error: 'alert alert-error',
    info: 'alert alert-info',
  }[type]

  return (
    <div className={`${alertClass} message`} role="alert">
      <span>{children}</span>
    </div>
  )
}
