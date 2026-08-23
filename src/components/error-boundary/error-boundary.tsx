import { Component, type ErrorInfo, type ReactNode } from 'react'
import { GlobalError } from '../global-error'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info)
  }

  render(): ReactNode {
    if (this.state.error) {
      return <GlobalError message={this.state.error.message} />
    }
    return this.props.children
  }
}
