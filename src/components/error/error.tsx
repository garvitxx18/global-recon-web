export function ErrorMessage({ message }: { message: string }) {
  if (!message) {
    return null
  }
  return (
    <div className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-[12px] text-rose-800" role="alert">
      {message}
    </div>
  )
}
