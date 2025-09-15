"use client"
import React, { useEffect, useState } from 'react'
import './businessPage.css'
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import { Suspense } from 'react'
import { BACKEND_API } from '../../api';



const BusinessDetailsPage = () => {

  const searchParams = useSearchParams();
  const [categoryData, setCategoryData] = useState<any>(null);
  const categoryId = searchParams.get("id");
  const businessName = searchParams.get("b_name");

  const fetchCategoryChild = async () => {
    try {
      const response = await axios.get(
        `${BACKEND_API}admin/categoryChild/${categoryId}`,
        {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        }
      );
      console.log(response.data, "response.data")
      setCategoryData(response.data);
    } catch (error) {
      console.error("Error fetching category child:", error);
    }
  };

  useEffect(() => {
    if (categoryId) {
      fetchCategoryChild();
    }
  }, [categoryId]);

  if (!categoryData) return (<div className="loader">
    <div className="circle">
      <div className="dot"></div>
      <div className="outline"></div>
    </div>
    <div className="circle">
      <div className="dot"></div>
      <div className="outline"></div>
    </div>
    <div className="circle">
      <div className="dot"></div>
      <div className="outline"></div>
    </div>
    <div className="circle">
      <div className="dot"></div>
      <div className="outline"></div>
    </div>
  </div>)


  const renderCategoryWithPrices = (category: any, parentPath: string[] = [], isRoot = false) => {
    const pricedChildren = category?.children?.filter((child: any) => child.price !== null);
    const nestedChildren = category?.children?.filter(
      (child: any) => !child.price && child.children?.length > 0
    );

    const currentPath = isRoot ? parentPath : [...parentPath, category.name];
    const fullPath = currentPath.join(" > ");

    return (
      <>
        {pricedChildren?.length > 0 && (
          <div key={category.id} className="mb-10">
            {!isRoot && <h2 className="text-2xl font-semibold mb-3 mt-12 text-[#636363]">{fullPath}</h2>}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {pricedChildren.map((item: any) => (
                <article
                  key={item.id}
                  className="product-card border rounded-lg p-4 shadow"
                >
                  <div className="product-image flex justify-center items-center h-40 bg-gray-100">
                    {item.imageUrl ? (
                      <img
                        src={`${item.imageUrl}`}
                        alt={item.name}
                        className="h-full object-cover"
                      />
                    ) : (
                      <i className="fas fa-seedling text-4xl text-green-600"></i>
                    )}
                  </div>
                  <div className="product-info mt-4">
                    <h3 className="text-lg font-bold">{item.name}</h3>
                    {/* Terms & Conditions */}
                    {item?.termsAndCondition && (
                      <ul className="list-disc ml-4 text-sm text-gray-600 space-y-1">
                        {item.termsAndCondition.split(",").map((term: string, index: number) => (
                          <li key={index}>{term.trim()}</li>
                        ))}
                      </ul>
                    )}

                    <div className="product-pricing mt-4">
                      <span className="price font-semibold text-xl">
                        ₹{item.price}
                      </span>
                    </div>
                    <div className="product-actions mt-4">
                      <button
                        className="btn btn-primary bg-green-600 text-white px-4 py-2 rounded"
                        aria-label={`Add ${item.name} to cart`}
                      >
                        <i className="fas fa-cart-plus"></i> Book Now
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Recurse into nested children */}
        {nestedChildren?.map((child: any) =>
          renderCategoryWithPrices(child, currentPath, false)
        )}
      </>
    );
  };



  return (
    <div>
      <header className="header">
        <nav className="navbar">
          <div className="nav-container">
            <div className="nav-logo">
              <i className="fas fa-seedling"></i>
              <span>{businessName}</span>
            </div>
            <ul className="nav-menu">
              <li><a href="#home">Home</a></li>
              <li><a href="#products">Products</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
            <div className="nav-actions">
              <button className="cart-icon" id="cartIcon" aria-label="Open shopping cart">
                <i className="fas fa-shopping-cart"></i>
                <span className="cart-count" id="cartCount">0</span>
              </button>
              <div className="nav-toggle">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <div className="cart-sidebar" id="cartSidebar">
        <div className="cart-header">
          <h3><i className="fas fa-shopping-cart"></i> Shopping Cart</h3>
          <button className="cart-close" id="cartClose" aria-label="Close shopping cart">
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="cart-items" id="cartItems">
        </div>
        <div className="cart-footer">
          <div className="cart-total">
            <span>Total:</span>
            <span className="total-amount" id="cartTotal">₹0</span>
          </div>
          <button className="btn btn-primary checkout-btn" id="checkoutBtn">
            <i className="fas fa-phone"></i> Call to Order
          </button>
          <button className="btn btn-secondary clear-cart-btn" id="clearCartBtn">
            <i className="fas fa-trash"></i> Clear Cart
          </button>
        </div>
      </div>

      <div className="cart-overlay" id="cartOverlay"></div>

      <main>
        <section id="home" className="hero">
          <div className="hero-container">
            <div className="hero-content">
              <h1>{businessName}</h1>
              <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry s standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.</p>
              <div className="hero-stats" role="region" aria-label="Business Statistics">
                <div className="stat">
                  <span className="stat-number" aria-label="Multiple years">15+</span>
                  <span className="stat-label">Years Experience</span>
                </div>
                <div className="stat">
                  <span className="stat-number" aria-label="Over 1000 customers">1000+</span>
                  <span className="stat-label">Happy Customers</span>
                </div>
                <div className="stat">
                  <span className="stat-number" aria-label="100 percent">100%</span>
                  <span className="stat-label">Pure Organic</span>
                </div>
              </div>
              <div className="hero-buttons">
                <a href="#products" className="btn btn-primary" aria-label="View our organic oil products">View Products</a>
                <a href="#contact" className="btn btn-secondary" aria-label="Contact us for organic oils">Order Now</a>
              </div>
            </div>
            <div className="hero-image">
              <div className="oil-animation" aria-hidden="true">
                <i className="fas fa-seedling"></i>
              </div>
            </div>
          </div>
        </section>

        <section id="products" className="products py-8">
          <div className="container mx-auto">
            <header className="section-header mb-4">
              <h2 className="text-3xl font-bold">{categoryData.name}</h2>
              {businessName && (
                <p className="text-gray-600">
                  {businessName} services and pricing
                </p>
              )}
            </header>

            {renderCategoryWithPrices(categoryData, [], true)}
          </div>
        </section>


        <section id="contact" className="contact">
          <div className="container">
            <header className="section-header">
              <h2>Contact Us</h2>
              <p>Get in touch with us</p>
            </header>
            <div className="contact-content">
              <div className="contact-info">
                <div className="contact-item">
                  <i className="fas fa-phone"></i>
                  <div>
                    <h4>Phone</h4>
                    <p>+91 9542356256</p>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-map-marker-alt"></i>
                  <div>
                    <h4>Location</h4>
                    <p>Hyderabad, Telangana</p>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-clock"></i>
                  <div>
                    <h4>Business Hours</h4>
                    <p>8:00 AM - 8:00 PM</p>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-seedling"></i>
                  <div>
                    <h4>Products</h4>
                    <p>Expore</p>
                  </div>
                </div>
              </div>
              <div className="contact-form">
                <form>
                  <div className="form-group">
                    <input type="text" placeholder="Your Name" required />
                  </div>
                  <div className="form-group">
                    <input type="tel" placeholder="Phone Number" required />
                  </div>

                  <div className="form-group">
                    <textarea placeholder="Message (Optional)"></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary">Send Message</button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <div className="footer-logo">
                <i className="fas fa-seedling" aria-hidden="true"></i>
                <span>Lorem Ipsum</span>
              </div>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
              </p>
              <nav className="social-links" aria-label="Social Media Links">
                <a href="#" aria-label="Facebook"><i className="fab fa-facebook" aria-hidden="true"></i></a>
                <a href="#" aria-label="Instagram"><i className="fab fa-instagram" aria-hidden="true"></i></a>
                <a href="#" aria-label="WhatsApp"><i className="fab fa-whatsapp" aria-hidden="true"></i></a>
              </nav>
            </div>

            <div className="footer-section">
              <h4>Lorem Links</h4>
              <ul>
                <li><a href="#">Lorem</a></li>
                <li><a href="#">Ipsum</a></li>
                <li><a href="#">Dolor</a></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>Sample Products</h4>
              <ul>
                <li>Lorem Product 1</li>
                <li>Ipsum Product 2</li>
                <li>Dolor Product 3</li>

              </ul>
            </div>

            <div className="footer-section">
              <h4>Contact Info</h4>
              <div className="contact-info-footer">
                <p><i className="fas fa-phone"></i> +00 123456789</p>
                <p><i className="fas fa-map-marker-alt"></i> Lorem City, Ipsum State</p>
                <p><i className="fas fa-clock"></i> 9:00 AM - 6:00 PM</p>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2025 Sameep Company. All Rights Reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default function Page() {
  return (
    <section>
      <Suspense fallback={<p>Loading...</p>}>
        <BusinessDetailsPage />
      </Suspense>

    </section>
  )
}
