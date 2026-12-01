import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error, errorInfo) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('Hosana Studio ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="stage-section d-flex align-items-center" style={{ minHeight: '72vh' }}>
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-md-9 col-lg-7">
                <div className="spotlight-card p-4 p-md-5 text-center">
                  <div
                    className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
                    style={{
                      width: '72px',
                      height: '72px',
                      background: 'rgba(239, 43, 79, 0.14)',
                      border: '1px solid rgba(239, 43, 79, 0.45)',
                      boxShadow: '0 0 24px rgba(239, 43, 79, 0.22)'
                    }}
                  >
                    <i className="bi bi-exclamation-triangle-fill fs-2 text-crimson" />
                  </div>

                  <span className="stage-kicker mb-3">SỰ CỐ HIỂN THỊ SÂN KHẤU</span>
                  <h1 className="font-display fs-1 text-ivory mb-2">
                    Đã xảy ra lỗi không mong muốn
                  </h1>
                  <p className="text-stage-muted mb-4">
                    Rất xin lỗi vì sự gián đoạn này. Bạn có thể tải lại trang hoặc quay về Trang
                    chủ để tiếp tục trải nghiệm không gian âm thanh của Hosana Studio.
                  </p>

                  {this.state.error?.message && (
                    <div
                      className="font-mono small text-start p-3 rounded-3 mb-4"
                      style={{
                        background: 'rgba(0, 0, 0, 0.45)',
                        border: '1px solid rgba(247, 244, 238, 0.1)',
                        color: '#f7c65e'
                      }}
                    >
                      {this.state.error.message}
                    </div>
                  )}

                  <div className="d-flex flex-wrap justify-content-center gap-3">
                    <button
                      type="button"
                      className="btn btn-gold"
                      onClick={this.handleReload}
                    >
                      <i className="bi bi-arrow-clockwise me-2" />
                      Tải lại trang
                    </button>
                    <button
                      type="button"
                      className="btn btn-stage-outline"
                      onClick={this.handleGoHome}
                    >
                      <i className="bi bi-house-door me-2" />
                      Về Trang chủ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
