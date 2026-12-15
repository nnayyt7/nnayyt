import { Component } from 'react'

/** Kalau WebGL gagal di tengah jalan, tampilkan fallback statis. */
export default class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('Scene 3D dimatikan:', err?.message)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
