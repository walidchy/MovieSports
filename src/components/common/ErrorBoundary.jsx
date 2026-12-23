import React from 'react';
import Notice from './Notice';

// Keeps the header and navigation when a page fails. Moving to another page tries again.
export default class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate({ page }) {
    if (this.state.failed && page !== this.props.page) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="frame page-block">
        <h1 className="page-title">The projector stopped.</h1>
        <Notice role="alert" action={<button type="button" className="button button-primary" onClick={() => window.location.reload()}>Reload the page</button>}>
          Something went wrong on this page. Your saved films and tickets are safe.
        </Notice>
      </div>
    );
  }
}
