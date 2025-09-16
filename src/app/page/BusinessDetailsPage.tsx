"use client";
import React, { useEffect, useState } from "react";
import "../businessPage.css";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { BACKEND_API } from "../../../api";
import toast from "react-hot-toast";

const BusinessDetailsPage = () => {
    const searchParams = useSearchParams();
    const [categoryData, setCategoryData] = useState<any>(null);
    const categoryId = searchParams.get("id");

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        message: "",
    });
    const [loading, setLoading] = useState(false);

    const fetchCategoryChild = async () => {
        try {
            const response = await axios.get(
                `${BACKEND_API}admin/getVendorBusinessPublicPage/${categoryId}`,
                {
                    headers: {
                        "ngrok-skip-browser-warning": "true",
                    },
                }
            );
            console.log(response.data, "response.data");
            setCategoryData(response.data);
        } catch (error) {
            console.error("Error fetching category child:", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.phone) {
            toast.error("Name and Phone are required!");
            return;
        }

        try {
            setLoading(true);
            const payload = {
                ...formData,
                businessVendorId: categoryData?.getBusinessById?.id,
            };

            const res = await axios.post(
                `${BACKEND_API}admin/addCustomerEnquiry`,
                payload,
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            if (res.status === 201) {
                toast.success("Enquiry sent successfully!");
                setFormData({ name: "", phone: "", message: "" });
            }
        } catch (error) {
            console.error("Error sending enquiry:", error);
            toast.error("Failed to send enquiry. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (categoryId) {
            fetchCategoryChild();
        }
    }, [categoryId]);

    if (!categoryData)
        return (
            <div className="loader">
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
            </div>
        );

    const renderCategoryWithPrices = (
        category: any,
        parentPath: string[] = [],
        isRoot = false
    ) => {
        const pricedChildren = category?.children?.filter(
            (child: any) =>
                child.price !== null ||
                (child.servicePrice && child.servicePrice.length > 0)
        );

        const nestedChildren = category?.children?.filter(
            (child: any) => !child.price && child.children?.length > 0
        );

        const currentPath = isRoot ? parentPath : [...parentPath, category.name];
        const fullPath = currentPath.join(" > ");

        return (
            <>
                {pricedChildren?.length > 0 && (
                    <div key={category.id} className="mb-10">
                        {!isRoot && (
                            <h2 className="text-2xl font-semibold mb-3 mt-12 text-[#636363]">
                                {fullPath}
                            </h2>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                            {pricedChildren.map((item: any) => {
                                // Pick service price if available
                                const servicePrice =
                                    item?.servicePrice && item.servicePrice.length > 0
                                        ? item.servicePrice[0] // take first servicePrice (or loop if you want multiple)
                                        : null;

                                const finalPrice = servicePrice?.price ?? item.price;
                                const discount = servicePrice?.discount ?? null;

                                return (
                                    <article
                                        key={item.id}
                                        className="product-card border rounded-lg p-4 shadow"
                                    >
                                        <div className="product-image flex justify-center items-center h-40 bg-gray-100">
                                            {item.imageUrl ? (
                                                <img
                                                    src={item.imageUrl}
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
                                                    {item.termsAndCondition
                                                        .split(",")
                                                        .map((term: string, index: number) => (
                                                            <li key={index}>{term.trim()}</li>
                                                        ))}
                                                </ul>
                                            )}

                                            <div className="product-pricing mt-4">
                                                {discount ? (
                                                    <>
                                                        <span className="price font-semibold text-xl text-green-600">
                                                            ₹{finalPrice}{" "}
                                                        </span>
                                                        {/* <span className="line-through text-gray-500 ml-2">
                              ₹{item.price}
                            </span> */}
                                                        <span className="ml-2 text-red-500">
                                                            ({discount}% OFF)
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="price font-semibold text-xl">
                                                        ₹{finalPrice}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="product-actions mt-4">
                                                <button
                                                    className="btn btn-primary bg-green-600 text-white px-4 py-2 rounded"
                                                    aria-label={`Book ${item.name}`}
                                                >
                                                    <i className="fas fa-cart-plus"></i> Book Now
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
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
                            <span>{categoryData?.getBusinessById?.name}</span>
                        </div>
                        <ul className="nav-menu">
                            <li>
                                <a href="#home">Home</a>
                            </li>
                            <li>
                                <a href="#products">Products</a>
                            </li>
                            <li>
                                <a href="#contact">Contact</a>
                            </li>
                        </ul>
                        <div className="nav-actions">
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
                    <h3>
                        <i className="fas fa-shopping-cart"></i> Shopping Cart
                    </h3>
                    <button
                        className="cart-close"
                        id="cartClose"
                        aria-label="Close shopping cart"
                    >
                        <i className="fas fa-times"></i>
                    </button>
                </div>
                <div className="cart-items" id="cartItems"></div>
                <div className="cart-footer">
                    <div className="cart-total">
                        <span>Total:</span>
                        <span className="total-amount" id="cartTotal">
                            ₹0
                        </span>
                    </div>
                    <button className="btn btn-primary checkout-btn" id="checkoutBtn">
                        <i className="fas fa-phone"></i> Call to Order
                    </button>
                    <button
                        className="btn btn-secondary clear-cart-btn"
                        id="clearCartBtn"
                    >
                        <i className="fas fa-trash"></i> Clear Cart
                    </button>
                </div>
            </div>

            <div className="cart-overlay" id="cartOverlay"></div>

            <main>
                <section id="home" className="hero">
                    <div className="hero-container">
                        <div className="hero-content">
                            <h1>{categoryData?.getBusinessById?.name}</h1>
                            <p>
                                {categoryData?.getBusinessById?.description}
                            </p>
                            <div
                                className="hero-stats"
                                role="region"
                                aria-label="Business Statistics"
                            >
                                <div className="stat">
                                    <span className="stat-number" aria-label="Multiple years">
                                        {categoryData?.getBusinessById?.experienceInYears}+
                                    </span>
                                    <span className="stat-label">Years Experience</span>
                                </div>
                                {/* <div className="stat">
                  <span
                    className="stat-number"
                    aria-label="Over 1000 customers"
                  >
                    1000+
                  </span>
                  <span className="stat-label">Happy Customers</span>
                </div>
                <div className="stat">
                  <span className="stat-number" aria-label="100 percent">
                    100%
                  </span>
                  <span className="stat-label">Pure Organic</span>
                </div> */}
                            </div>
                            <div className="hero-buttons">
                                <a
                                    href="#products"
                                    className="btn btn-primary"
                                    aria-label="View our organic oil products"
                                >
                                    View Products
                                </a>
                                <a
                                    href="#contact"
                                    className="btn btn-secondary"
                                    aria-label="Contact us for organic oils"
                                >
                                    Order Now
                                </a>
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
                            {categoryData?.getBusinessById?.name && (
                                <p className="text-gray-600">
                                    {categoryData?.getBusinessById?.name} services and pricing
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
                                        <p>{categoryData.getBusinessById.phone}</p>
                                    </div>
                                </div>

                                <div className="contact-item">
                                    <i className="fas fa-map-marker-alt"></i>
                                    <div>
                                        <h4>Location</h4>
                                        <p>
                                            {categoryData.getBusinessById.address},{" "}
                                            {
                                                categoryData.getBusinessById.signupLevelsConfigurationsFieldsResponse.find(
                                                    (f: any) =>
                                                        f.CategorySignupLevelsConfigurationsField
                                                            .BusinessFields.name === "City"
                                                )?.response
                                            }
                                            ,{" "}
                                            {
                                                categoryData.getBusinessById.signupLevelsConfigurationsFieldsResponse.find(
                                                    (f: any) =>
                                                        f.CategorySignupLevelsConfigurationsField
                                                            .BusinessFields.name === "State"
                                                )?.response
                                            }
                                            -{" "}
                                            {
                                                categoryData.getBusinessById.signupLevelsConfigurationsFieldsResponse.find(
                                                    (f: any) =>
                                                        f.CategorySignupLevelsConfigurationsField
                                                            .BusinessFields.name === "Pincode"
                                                )?.response
                                            }
                                        </p>
                                    </div>
                                </div>

                                <div className="contact-item">
                                    <i className="fas fa-envelope"></i>
                                    <div>
                                        <h4>Email</h4>
                                        <p>{categoryData?.getBusinessById?.email}</p>
                                    </div>
                                </div>
                            </div>

                            {/* contact form stays same */}
                            <div className="contact-form">
                                <form onSubmit={handleSubmit}>
                                    <div className="form-group">
                                        <input
                                            type="text"
                                            placeholder="Your Name"
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData({ ...formData, name: e.target.value })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <input
                                            type="tel"
                                            placeholder="Phone Number"
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({ ...formData, phone: e.target.value })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <textarea
                                            placeholder="Message (Optional)"
                                            value={formData.message}
                                            onChange={(e) =>
                                                setFormData({ ...formData, message: e.target.value })
                                            }
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={loading}
                                    >
                                        {loading ? "Sending..." : "Send Message"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="footer">
                <div className="container">
                    <div className="footer-content">
                        {/* Business info + logo */}
                        <div className="footer-section">
                            <div className="footer-logo">
                                <i className="fas fa-seedling" aria-hidden="true"></i>
                                <span>{categoryData?.getBusinessById?.name}</span>
                            </div>
                            <p>{categoryData?.getBusinessById?.description}</p>

                            {/* Social Media Links */}
                            <nav className="social-links" aria-label="Social Media Links">
                                {categoryData?.getBusinessById?.vendorBusinessSocialMedia?.map(
                                    (social: any, idx: number) => (
                                        <a
                                            key={idx}
                                            href={
                                                social.link?.startsWith("http")
                                                    ? social.link
                                                    : `https://${social.link}`
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={social.SocialMediaHandler?.name}
                                        >
                                            <img
                                                src={social.SocialMediaHandler?.imageKey}
                                                alt={social.SocialMediaHandler?.name}
                                                className="w-6 h-6 inline-block"
                                            />
                                        </a>
                                    )
                                )}
                            </nav>
                        </div>

                        {/* Extra Links */}
                        <div className="footer-section">
                            <h4>Links</h4>
                            <ul>
                                <li>
                                    <a href="#home">Home</a>
                                </li>
                                <li>
                                    <a href="#products">Products</a>
                                </li>
                                <li>
                                    <a href="#contact">Contact</a>
                                </li>
                            </ul>
                        </div>

                        {/* Contact Info */}
                        <div className="footer-section">
                            <h4>Contact Info</h4>
                            <div className="contact-info-footer">
                                <p>
                                    <i className="fas fa-phone"></i>{" "}
                                    {categoryData?.getBusinessById?.email}
                                </p>
                                <p>
                                    <i className="fas fa-phone"></i>{" "}
                                    {categoryData?.getBusinessById?.phone}
                                </p>
                                <p>
                                    <i className="fas fa-map-marker-alt"></i>{" "}
                                    {categoryData?.getBusinessById?.address}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer bottom */}
                    <div className="footer-bottom">
                        <p>
                            &copy; {new Date().getFullYear()}{" "}
                            {categoryData?.getBusinessById?.name}. All Rights Reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default BusinessDetailsPage;
