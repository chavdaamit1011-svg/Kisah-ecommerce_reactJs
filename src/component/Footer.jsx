import React from "react";

const Footer = () => {
  return (
    <>
      {/* ===== FOOTER ===== */}
      <footer className="kisah-footer">
        <div className="top-line"></div>

        <div className="footer-grid">
          <div>
            <h4>QUICK LINKS</h4>
            <p>About Us</p>
            <p>Contact Us</p>
            <p>Store Locator</p>
            <p>Blogs</p>
          </div>

          <div>
            <h4>OUR POLICY</h4>
            <p>Shipping And Delivery</p>
            <p>Terms And Conditions</p>
            <p>Return And Exchange</p>
            <p>Product Disclaimer</p>
            <p>FAQs</p>
          </div>

          <div>
            <h4>GET IN TOUCH</h4>
            <p className="bold">
              +91 81009 93481 <br />
              <span>(only available on WhatsApp)</span>
            </p>
            <p>support@kisah.in</p>
            <p className="small">
              Monday–Friday 11am–6pm <br />
              Closed on weekends & public holidays
            </p>
          </div>

          <div>
            <h4>KEEP UP TO DATE</h4>

            <div className="subscribe">
              <input placeholder="Enter your email address" />
              <button>SUBSCRIBE</button>
            </div>

            <h4 className="mt">CONNECT WITH US</h4>
            <div className="icons">
              <span>◎</span>
              <span>◉</span>
              <span>▶</span>
            </div>

            <h4 className="mt">SECURE PAYMENTS</h4>
            <div className="payments">
              <span>VISA</span>
              <span>MC</span>
              <span>UPI</span>
              <span>PAYTM</span>
              <span>GPay</span>
            </div>
          </div>
        </div>

        <div className="bottom">
          © 2025 Kisah Apparels Pvt. Ltd. All Rights Reserved.
        </div>
      </footer>

      {/* ===== CSS ===== */}
      <style>{`
        .kisah-footer {
          background: #1f1a3a;
          color: #fff;
          font-family: sans-serif;
          padding-top: 40px;
        }

        .top-line {
          height: 2px;
          background: #c9a34a;
          margin-bottom: 40px;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 40px;
          padding: 0 80px;
        }

        h4 {
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 15px;
        }

        p {
          font-size: 14px;
          margin-bottom: 10px;
          cursor: pointer;
        }

        p span {
          font-size: 12px;
          opacity: 0.7;
        }

        .bold {
          font-weight: 600;
        }

        .small {
          font-size: 13px;
          line-height: 1.6;
        }

        .subscribe {
          display: flex;
          background: #fff;
          border-radius: 30px;
          overflow: hidden;
          margin-bottom: 20px;
        }

        .subscribe input {
          border: none;
          padding: 12px 15px;
          width: 100%;
          outline: none;
        }

        .subscribe button {
          border: none;
          background: #1f1a3a;
          color: #fff;
          padding: 0 22px;
          font-weight: 600;
        }

        .icons span {
          margin-right: 12px;
          font-size: 18px;
          cursor: pointer;
        }

        .payments span {
          background: #fff;
          color: #000;
          font-size: 12px;
          padding: 5px 8px;
          margin-right: 6px;
          border-radius: 4px;
        }

        .mt {
          margin-top: 25px;
        }

        .bottom {
          border-top: 1px solid rgba(255,255,255,0.2);
          margin-top: 40px;
          padding: 15px 0;
          text-align: center;
          font-size: 13px;
        }

        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr;
            padding: 0 30px;
          }
        }

        @media (max-width: 500px) {
          .footer-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
};

export default Footer;