import { useNavigate } from "react-router-dom";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Api from "../service/Api";

export default function Home() {
  const navigate = useNavigate();

  const render_product = (value) => {
    navigate(`/filter/${value}`);
  };

  // =========================
  // ✅ CATEGORY STYLES
  // =========================
  const cardBase = {
    position: "relative",
    cursor: "pointer",
    overflow: "hidden",
    background: "#7b1b1b",
    borderRadius: "16px",
  };

  const imgStyle = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "transform 0.35s ease",
    display: "block",
  };

  const textStyle = {
    position: "absolute",
    bottom: "16px",
    width: "100%",
    textAlign: "center",
    color: "#fff",
    fontSize: "16px",
    fontWeight: "800",
    letterSpacing: "1px",
    zIndex: 2,
    padding: "0 10px",
    textTransform: "uppercase",
    textShadow: "0 6px 18px rgba(0,0,0,0.45)",
  };

  // =========================
  // ✅ VIDEO PRODUCT SLIDER DATA
  // =========================
  const videoProducts = useMemo(
    () => [
      {
        video: "https://kisah.in/cdn/shop/files/quinn_z03ow3e4brjn98956pdq8123.mp4",
        img: "https://cdn.shopify.com/s/files/1/0496/1003/1256/files/file_c1a4a90f-2bcb-4696-8203-9adc0615d84f_200x200.jpg?v=1758094894",
        title: "Navy Blue Velvet Zipper Sherwani Trouser Set",
        price: "₹14,499",
      },
      {
        video: "https://kisah.in/cdn/shop/files/quinn_duljda8s4m5t433jrhz7zgwn.mp4",
        img: "https://cdn.shopify.com/s/files/1/0496/1003/1256/files/file_c1a4a90f-2bcb-4696-8203-9adc0615d84f_200x200.jpg?v=1758094894",
        title: "Black Silk Textured Embroidered Bandhgala",
        price: "₹10,999",
      },
      {
        video: "https://kisah.in/cdn/shop/files/quinn_zuuldpc78j6l2yfy8n3jqpq4.mp4",
        img: "https://cdn.shopify.com/s/files/1/0496/1003/1256/files/file_ea5d8640-1153-472c-8ed2-251c23e86bb7_200x200.jpg?v=1758530363",
        title: "Black Silk Blend Embroidered Sherwani",
        price: "₹13,999",
      },
      {
        video: "https://kisah.in/cdn/shop/files/quinn_u05afh8haie54zqqjmulg257.mp4",
        img: "https://cdn.shopify.com/s/files/1/0496/1003/1256/files/KA-1245-5671-T106-07_200x200.jpg?v=1757616518",
        title: "Cream Embroidered Kurta Jacket Set",
        price: "₹5,999",
      },
      {
        video: "https://kisah.in/cdn/shop/files/quinn_vgc6bqvaybrw0gem9mh00lc1.mp4",
        img: "https://cdn.shopify.com/s/files/1/0496/1003/1256/files/file_978ad295-f01c-450a-9132-f81f703396c4_200x200.jpg?v=1758095026",
        title: "Black Patterned Sherwani Set",
        price: "₹10,999",
      },
      {
        video: "https://kisah.in/cdn/shop/files/quinn_in1miu3fzxntrrelcos5117g.mp4",
        img: "https://cdn.shopify.com/s/files/1/0496/1003/1256/files/file_67a2bd64-5063-4b0f-a564-2554ce1d19cb_200x200.jpg?v=1758530063",
        title: "Classic Black Indo Western",
        price: "₹12,499",
      },
      {
        video: "https://kisah.in/cdn/shop/files/quinn_oti2zj1x8hejwpayyj344q56.mp4",
        img: "https://cdn.shopify.com/s/files/1/0496/1003/1256/files/file_24d6613f-ab8c-4695-9f8c-047ee5f83d8a_200x200.jpg?v=1758529479",
        title: "Designer Black Sherwani",
        price: "₹15,999",
      },
    ],
    []
  );

  // =========================
  // ✅ VIDEO SLIDER (FIXED + IMPROVED)
  // =========================
  const sliderRef = useRef(null);

  const scrollByCards = (dir) => {
    if (!sliderRef.current) return;

    const first = sliderRef.current.querySelector(".videoSlideCard");
    const cardWidth = first ? first.offsetWidth : 280;
    const gap = 16;

    const visibleWidth = sliderRef.current.clientWidth;
    const perView = Math.max(1, Math.floor(visibleWidth / (cardWidth + gap)));
    const amount = perView * (cardWidth + gap);

    sliderRef.current.scrollBy({
      left: dir === "next" ? amount : -amount,
      behavior: "smooth",
    });
  };

  // =========================
  // ✅ FEATURED COLLECTION (API /products)
  // =========================
  const [featured, setFeatured] = useState([]);
  const [featLoading, setFeatLoading] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadFeatured = async () => {
      try {
        setFeatLoading(true);
        const res = await Api.get("/products");
        const all = res.data || [];
        if (!ignore) setFeatured(all.slice(0, 8));
      } catch (e) {
        if (!ignore) setFeatured([]);
      } finally {
        if (!ignore) setFeatLoading(false);
      }
    };

    loadFeatured();
    return () => {
      ignore = true;
    };
  }, []);

  // =========================
  // ✅ CATEGORY GRID DATA
  // =========================
  const categories = useMemo(
    () => [
      { name: "KURTA SET", type: "kurta_set", img: "https://kisah.in/cdn/shop/files/KURTA_SET_e8356b34-20fe-4703-ae4c-33b99eec1baa.png?v=1767675945&width=600" },
      { name: "INDO WESTERN", type: "indo_western", img: "https://kisah.in/cdn/shop/files/INDO-WESTERN_a2f67941-709c-4130-af39-4bbe325b7ffe.png?v=1767675967&width=600" },
      { name: "JACKET SET", type: "jacket_set", img: "https://kisah.in/cdn/shop/files/JACKET_SET_a9779e66-b378-46c3-ba10-aa034868c470.png?v=1767675993&width=600" },
      { name: "KURTA", type: "kurta", img: "https://kisah.in/cdn/shop/files/KURTA_3de71f28-b544-41ac-ac69-6af7e0dd0c18.png?v=1767676037&width=600" },
      { name: "JACKET", type: "jacket_set", img: "https://kisah.in/cdn/shop/files/JACKET_9389ff1b-ac5f-4a73-ab15-df20250d7fb0.png?v=1767676114&width=600" },
      { name: "JODHPURI BANDHGALA", type: "jodhpuri", img: "https://kisah.in/cdn/shop/files/JODHPURI_BANDHGALA_b9f34bae-fad0-42d2-9d2e-a84406606248.png?v=1767676135&width=600" },
      { name: "SHERWANI & ACHKANS", type: "sherwani", img: "https://kisah.in/cdn/shop/files/SHERWANI_ACHKANS_b51602d2-baf4-4896-9759-82d55d2744bc.png?v=1767676159&width=600" },
      { name: "SHORT KURTA", type: "short_kurta", img: "https://kisah.in/cdn/shop/files/SHORT_KURTA_66eb902c-6882-40df-9bd4-fcbaabe1f637.png?v=1767676183&width=600" },
      { name: "PLUS SIZE", type: "plus-size", img: "https://kisah.in/cdn/shop/files/PLUS_SIZE_d314ce53-4155-4cf9-819f-6ad68fd01a03.png?v=1767676203&width=600" },
      { name: "KIDS", type: "kids", img: "https://kisah.in/cdn/shop/files/KIDS_bbd52ea7-c167-4acb-9b7c-c1c6138fec49.png?v=1767676250&width=600" },
      { name: "NEW ARRIVALS", type: "new_arrivals", img: "https://kisah.in/cdn/shop/files/AFTER_PARTY_4a82362f-b582-4a79-aa8a-d6c6a4f0ae07.png?v=1767676228&width=600" },
      { name: "SHOP ALL", type: "shop", img: "https://kisah.in/cdn/shop/files/SHOP_ALL_ceb75cf9-09e7-42ea-a7b4-679bbd457abf.png?v=1767676392&width=600" },
    ],
    []
  );

  return (
    <>
      <style>{`
  .homeHero{ width:100%; display:block; }

  /* ✅ Section title responsive (desktop same, mobile smaller) */
  .sectionTitle{
    text-align:center;
    margin: 48px 0 26px;
    font-size: clamp(22px, 3.2vw, 34px);
    font-weight: 900;
    letter-spacing: 1px;
  }
  @media (max-width: 576px){
    .sectionTitle{
      margin: 22px 0 14px;     /* ✅ smaller */
      font-size: 20px;         /* ✅ smaller */
      letter-spacing: .5px;
    }
  }

  /* ✅ Category grid responsive (desktop same) */
  .catGrid{
    display:grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 22px;
    padding: 0 40px 56px;
  }
  @media (max-width: 1200px){
    .catGrid{ grid-template-columns: repeat(3, 1fr); padding: 0 18px 42px; }
  }
  @media (max-width: 768px){
    .catGrid{ grid-template-columns: repeat(2, 1fr); gap: 14px; padding: 0 12px 32px; }
  }

  /* ✅ ONLY MOBILE: make grid smaller (without affecting desktop) */
  @media (max-width: 576px){
    .catGrid{
      gap: 10px;              /* ✅ smaller */
      padding: 0 10px 22px;   /* ✅ smaller */
    }
  }
  @media (max-width: 420px){
    .catGrid{
      grid-template-columns: repeat(2, 1fr); /* ✅ 1fr was too big */
      gap: 10px;
      padding: 0 10px 22px;
    }
  }

  /* ✅ Video slider (desktop same) */
  .videoWrap{
    position: relative;
    margin-top: 14px;
  }
  .videoTrack{
    display:flex;
    gap:16px;
    overflow:auto;
    scroll-snap-type:x mandatory;
    padding: 8px 4px 14px;
    scrollbar-width:none;
  }
  .videoTrack::-webkit-scrollbar{ display:none; }

  .videoSlideCard{
    scroll-snap-align:start;
    flex: 0 0 auto;
    width: 300px;
    border-radius: 16px;
    overflow:hidden;
    background:#fff;
    box-shadow: 0 6px 18px rgba(0,0,0,0.08);
    transition: transform .2s ease, box-shadow .2s ease;
    cursor:pointer;
  }
  .videoSlideCard:hover{
    transform: translateY(-4px);
    box-shadow: 0 12px 28px rgba(0,0,0,0.12);
  }

  /* ✅ ONLY MOBILE: card+video smaller */
  @media (max-width: 576px){
    .videoSlideCard{ width: 220px; }   /* ✅ was 250 */
  }

  .videoEl{
    width:100%;
    height: 360px;
    object-fit: cover;
    display:block;
    background:#000;
  }
  @media (max-width: 576px){
    .videoEl{ height: 260px; }         /* ✅ was 320 */
  }

  .slideBtn{
    width: 42px;
    height: 42px;
    border-radius: 999px;
    border: none;
    background: rgba(255,255,255,0.95);
    box-shadow: 0 10px 25px rgba(0,0,0,0.18);
    display:flex;
    align-items:center;
    justify-content:center;
    position:absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 3;
    transition: .2s ease;
  }
  .slideBtn:hover{ transform: translateY(-50%) scale(1.06); }
  .slideBtn:active{ transform: translateY(-50%) scale(0.98); }
  .slideBtnLeft{ left: 4px; }
  .slideBtnRight{ right: 4px; }

  /* ✅ hide scrollbar (featured) */
  .hideScroll::-webkit-scrollbar{ display:none; }
  .hideScroll{ scrollbar-width:none; -ms-overflow-style:none; }
`}</style>


      {/* HERO */}
      <img
        src="https://kisah.in/cdn/shop/files/Artboard_2-min.jpg"
        className="homeHero"
        alt="hero"
      />

      {/* SHOP BY CATEGORY */}
      <h2 className="sectionTitle">SHOP BY CATEGORY</h2>

      <div className="container">
        <div className="catGrid">
          {categories.map((item) => (
            <div
              key={item.type}
              style={cardBase}
              onClick={() => render_product(item.type)}
              onMouseEnter={(e) =>
                (e.currentTarget.querySelector("img").style.transform = "scale(1.06)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.querySelector("img").style.transform = "scale(1)")
              }
            >
              <img src={item.img} alt={item.name} style={imgStyle} />
              <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.25)" }} />
              {/* <span style={textStyle}>{item.name}</span> */}
            </div>
          ))}
        </div>
      </div>

      {/* Banner */}
      <img
        src="https://kisah.in/cdn/shop/files/kisha_desk.png?v=1767674922&width=1400"
        className="homeHero"
        alt="banner"
      />

      {/* Small logo */}
      <div className="container">
        <img
          src="https://kisah.in/cdn/shop/files/WhatsApp_Image_2026-01-05_at_6.37.10_PM-removebg-preview.png?v=1767674294"
          alt=""
          style={{
            width: "min(180px, 45vw)",
            padding: "18px 0",
            height: "auto",
            display: "block",
          }}
        />
      </div>

      {/* ✅ VIDEO SECTION */}
      <div className="container my-4">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h2 className="m-0" style={{ fontWeight: 900, fontSize: "clamp(18px,2.4vw,28px)" }}>
            Trending Videos
          </h2>

          <button className="btn btn-outline-dark" onClick={() => render_product("shop")}>
            Shop All
          </button>
        </div>

        <div className="videoWrap">
          <button className="slideBtn slideBtnLeft" onClick={() => scrollByCards("prev")} aria-label="prev" type="button">
            <span style={{ fontSize: 22, lineHeight: 1 }}>‹</span>
          </button>

          <div ref={sliderRef} className="videoTrack">
            {videoProducts.map((p, i) => (
              <div key={i} className="videoSlideCard" onClick={() => render_product("shop")}>
                <video src={p.video} poster={p.img} muted loop autoPlay playsInline className="videoEl" />
                <div className="p-3">
                  <p className="mb-1 fw-semibold" style={{ fontSize: 14 }}>{p.title}</p>
                  <p className="fw-bold mb-0">{p.price}</p>
                </div>
              </div>
            ))}
          </div>

          <button className="slideBtn slideBtnRight" onClick={() => scrollByCards("next")} aria-label="next" type="button">
            <span style={{ fontSize: 22, lineHeight: 1 }}>›</span>
          </button>
        </div>
      </div>

      {/* ✅ FEATURED COLLECTION (API) */}
      <div className="container my-5">
        <h2 className="text-center fw-bold mb-4">Featured Collection</h2>

        {featLoading && (
          <div className="text-center py-3">
            <div className="spinner-border" role="status" />
          </div>
        )}

        <div className="d-flex overflow-auto pb-3 hideScroll" style={{ gap: 16, scrollSnapType: "x mandatory" }}>
          {featured.map((p) => (
            <div
              key={p.id}
              className="card shadow-sm flex-shrink-0"
              style={{ width: 260, scrollSnapAlign: "start", cursor: "pointer" }}
              onClick={() => navigate(`/page/${p.id}`)}
            >
              <img src={p.image} alt={p.name} className="card-img-top" style={{ height: 340, objectFit: "cover" }} />
              <div className="card-body text-center d-flex flex-column">
                <h6 className="fw-semibold" style={{ minHeight: 42 }}>{p.name}</h6>
                <p className="fw-bold mb-1">₹{p.price}</p>

                <div className="mt-auto d-flex gap-2">
                  <button className="btn btn-dark w-100" type="button" onClick={(e) => { e.stopPropagation(); navigate(`/page/${p.id}`); }}>
                    View
                  </button>
                  <button className="btn btn-outline-primary w-100" type="button" onClick={(e) => { e.stopPropagation(); render_product("shop"); }}>
                    Shop
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Shop All */}
          <div className="card shadow-sm border-primary flex-shrink-0" style={{ width: 260, scrollSnapAlign: "start", cursor: "pointer" }} onClick={() => render_product("shop")}>
            <div className="card-body d-flex flex-column justify-content-center text-center">
              <h4 className="fw-bold mb-3">Shop All</h4>
              <button className="btn btn-primary">Explore Collection</button>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ CUSTOMER STORIES (Added back) */}
      <h2
        style={{
          fontSize: "clamp(22px, 4vw, 38px)",
          fontWeight: 900,
          letterSpacing: "2px",
          color: "#23166a",
          textAlign: "center",
        }}
      >
        CUSTOMER STORIES
      </h2>

      <div className="container my-5">
        <div id="customerReviewCarousel" className="carousel slide" data-bs-ride="carousel">
          <div className="carousel-inner shadow-sm rounded p-4">
            {/* Slide 1 */}
            <div className="carousel-item active">
              <div className="row align-items-center">
                <div className="col-md-6 mb-3 mb-md-0">
                  <img
                    src="https://kisah.in/cdn/shop/files/WhatsApp_Image_2025-10-21_at_16.57.26_8eb69bd4.jpg?v=1761983050&width=740"
                    className="img-fluid rounded"
                    style={{ height: "420px", objectFit: "cover", width: "100%" }}
                    alt=""
                  />
                </div>
                <div className="col-md-6">
                  <p className="fs-5 text-muted">
                    This Diwali, from the oldest to the youngest in our family, everyone was perfectly coordinated in Kisah.
                    The outfits were elegant, comfortable, and drew so many compliments.
                  </p>
                </div>
              </div>
            </div>

            {/* Slide 2 */}
            <div className="carousel-item">
              <div className="row align-items-center">
                <div className="col-md-6 mb-3 mb-md-0">
                  <img
                    src="https://kisah.in/cdn/shop/files/Screenshot_2025-09-06_151354.png?v=1758721908&width=443"
                    className="img-fluid rounded"
                    style={{ height: "420px", objectFit: "cover", width: "100%" }}
                    alt=""
                  />
                </div>
                <div className="col-md-6">
                  <p className="fs-5 text-muted">
                    Loved the fitting and fabric quality. The detailing is premium and looks even better in real life.
                  </p>
                </div>
              </div>
            </div>

            {/* Slide 3 */}
            <div className="carousel-item">
              <div className="row align-items-center">
                <div className="col-md-6 mb-3 mb-md-0">
                  <img
                    src="https://kisah.in/cdn/shop/files/WhatsApp_Image_2025-09-01_at_1.47.11_PM_2.jpg?v=1758721816&width=740"
                    className="img-fluid rounded"
                    style={{ height: "420px", objectFit: "cover", width: "100%" }}
                    alt=""
                  />
                </div>
                <div className="col-md-6">
                  <p className="fs-5 text-muted">
                    The entire family outfit looked amazing. Very comfortable and stylish for festive occasions.
                  </p>
                </div>
              </div>
            </div>

            {/* Slide 4 */}
            <div className="carousel-item">
              <div className="row align-items-center">
                <div className="col-md-6 mb-3 mb-md-0">
                  <img
                    src="https://kisah.in/cdn/shop/files/WhatsApp_Image_2025-09-01_at_1.47.10_PM.jpg?v=1758721808&width=740"
                    className="img-fluid rounded"
                    style={{ height: "420px", objectFit: "cover", width: "100%" }}
                    alt=""
                  />
                </div>
                <div className="col-md-6">
                  <p className="fs-5 text-muted">
                    Great experience with Kisah. Elegant designs and perfect for celebrations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <button className="carousel-control-prev" type="button" data-bs-target="#customerReviewCarousel" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" style={{ filter: "brightness(0)" }} />
          </button>

          <button className="carousel-control-next" type="button" data-bs-target="#customerReviewCarousel" data-bs-slide="next">
            <span className="carousel-control-next-icon" style={{ filter: "brightness(0)" }} />
          </button>
        </div>
      </div>
    </>
  );
}
