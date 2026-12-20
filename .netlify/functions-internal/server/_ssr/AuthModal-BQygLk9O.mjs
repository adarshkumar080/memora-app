import { o as __toESM } from "../_runtime.mjs";
import { n as require_jsx_runtime, r as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { c as signInWithMongo, d as startAlbumCloudSync, f as stopAlbumCloudSync, i as getMongoSession, l as signOutWithMongo, m as uploadMediaFileToMongo, n as MemoraStore, p as updateProfileWithMongo, r as PLAN_CONFIG, s as resetPasswordWithMongo, u as signUpWithMongo } from "./album-cloud-sync-D6mxGQyO.mjs";
import { O as Mail, Y as Check, a as User, et as ArrowRight, f as Sparkles, h as ShieldCheck, k as Lock, n as X, t as Zap } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthModal-BQygLk9O.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PricingModal({ isOpen, onClose, onPlanChanged, highlightPlan = "plus" }) {
	const user = MemoraStore.getUser();
	const [selectedPlan, setSelectedPlan] = (0, import_react.useState)(highlightPlan);
	const [coupon, setCoupon] = (0, import_react.useState)("");
	const [isCheckingOut, setIsCheckingOut] = (0, import_react.useState)(false);
	const [isProcessing, setIsProcessing] = (0, import_react.useState)(false);
	const [successMessage, setSuccessMessage] = (0, import_react.useState)(null);
	const [checkoutError, setCheckoutError] = (0, import_react.useState)(null);
	const [confirmedPrice, setConfirmedPrice] = (0, import_react.useState)(null);
	if (!isOpen) return null;
	const currentPlan = user.plan;
	const calculateFinalPrice = (plan) => {
		return PLAN_CONFIG[plan].priceINR;
	};
	const handleStartCheckout = (plan) => {
		setSelectedPlan(plan);
		setIsCheckingOut(true);
		setSuccessMessage(null);
		setCheckoutError(null);
		setConfirmedPrice(null);
	};
	const getSessionToken = async () => {
		const { session } = await getMongoSession();
		if (!session?.access_token) throw new Error("Sign in with a verified email account before purchasing a plan.");
		return session.access_token;
	};
	const loadRazorpay = async () => {
		if (window.Razorpay) return;
		await new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = "https://checkout.razorpay.com/v1/checkout.js";
			script.onload = () => resolve();
			script.onerror = () => reject(/* @__PURE__ */ new Error("Could not load Razorpay checkout. Please try again."));
			document.body.appendChild(script);
		});
	};
	const handlePayment = async () => {
		setIsProcessing(true);
		setCheckoutError(null);
		setSuccessMessage(null);
		try {
			const accessToken = await getSessionToken();
			const orderResponse = await fetch("/api/billing/orders", {
				method: "POST",
				headers: {
					authorization: `Bearer ${accessToken}`,
					"content-type": "application/json"
				},
				body: JSON.stringify({
					plan: selectedPlan,
					couponCode: coupon.trim()
				})
			});
			const orderData = await orderResponse.json();
			if (!orderResponse.ok || !orderData.keyId || !orderData.orderId || !orderData.amount) throw new Error(orderData.error || "Could not create a secure payment order.");
			setConfirmedPrice(orderData.finalPrice ?? Math.round(orderData.amount / 100));
			await loadRazorpay();
			if (!window.Razorpay) throw new Error("Razorpay checkout did not initialize.");
			new window.Razorpay({
				key: orderData.keyId,
				amount: orderData.amount,
				currency: "INR",
				name: "MEMORA",
				description: `${PLAN_CONFIG[selectedPlan].name} — 30 days`,
				order_id: orderData.orderId,
				prefill: {
					name: user.displayName,
					email: user.email
				},
				theme: { color: "#e07a5f" },
				modal: { ondismiss: () => setIsProcessing(false) },
				handler: async (result) => {
					try {
						const verifyResponse = await fetch("/api/billing/verify", {
							method: "POST",
							headers: {
								authorization: `Bearer ${accessToken}`,
								"content-type": "application/json"
							},
							body: JSON.stringify({
								orderId: result.razorpay_order_id,
								paymentId: result.razorpay_payment_id,
								signature: result.razorpay_signature
							})
						});
						const verification = await verifyResponse.json();
						if (!verifyResponse.ok || !verification.plan) throw new Error(verification.error || "Payment verification did not complete.");
						MemoraStore.setUser({
							...MemoraStore.getUser(),
							plan: verification.plan,
							...verification.expiresAt ? { planExpiresAt: verification.expiresAt } : {}
						});
						setSuccessMessage("Payment verified. Your subscription is active.");
						onPlanChanged?.();
						window.setTimeout(() => {
							setIsCheckingOut(false);
							setSuccessMessage(null);
							onClose();
						}, 1800);
					} catch (verificationError) {
						setCheckoutError(verificationError instanceof Error ? verificationError.message : "Payment verification failed. Contact support if money was deducted.");
					} finally {
						setIsProcessing(false);
					}
				}
			}).open();
		} catch (paymentError) {
			setCheckoutError(paymentError instanceof Error ? paymentError.message : "Payment could not be started.");
			setIsProcessing(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: onClose,
				className: "absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
			}), !isCheckingOut ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center max-w-xl mx-auto mb-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-bold uppercase tracking-wider text-[#e07a5f] bg-[#e07a5f]/10 px-3 py-1 rounded-full",
						children: "Memora Cloud Plans"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-3xl sm:text-4xl font-bold mt-2 text-[#2b2118]",
						children: "Craft Memories Without Limits"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#8c7b6f] mt-1.5 leading-relaxed",
						children: "Choose the perfect plan for you and your friends. Plans last 30 days and all your existing pages are always kept safe."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-3xl border-2 p-6 flex flex-col justify-between transition-all bg-white ${currentPlan === "free" ? "border-[#2b2118] shadow-md" : "border-[#e8dfd1]"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold uppercase tracking-wider text-[#8c7b6f]",
									children: "Free"
								}), currentPlan === "free" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-[#2b2118]",
									children: "Current Plan"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-serif text-3xl font-bold text-[#2b2118]",
									children: "₹0"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-[#8c7b6f]",
									children: " / forever"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-2.5 text-xs text-[#5a483c]",
								children: PLAN_CONFIG.free.features.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f })]
								}, i))
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 pt-4 border-t border-[#e8dfd1]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								disabled: true,
								className: "w-full py-2.5 rounded-2xl bg-stone-100 text-stone-400 text-xs font-semibold cursor-not-allowed",
								children: "Default Plan"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `relative rounded-3xl border-2 p-6 flex flex-col justify-between transition-all bg-white ${selectedPlan === "plus" ? "border-[#e07a5f] shadow-xl ring-2 ring-[#e07a5f]/20" : "border-[#e8dfd1]"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute -top-3 left-1/2 -translate-x-1/2 bg-[#e07a5f] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow",
								children: "Most Popular"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold uppercase tracking-wider text-[#e07a5f]",
										children: "Memora Plus"
									}), currentPlan === "plus" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800",
										children: "Active"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-serif text-3xl font-bold text-[#2b2118]",
											children: ["₹", calculateFinalPrice("plus")]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-[#8c7b6f]",
											children: " / 30 days"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-[#8c7b6f] mt-0.5",
										children: "10 pages/album • 14 stickers"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-2.5 text-xs text-[#5a483c]",
									children: PLAN_CONFIG.plus.features.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-[#e07a5f] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f })]
									}, i))
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-6 pt-4 border-t border-[#e8dfd1]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => handleStartCheckout("plus"),
									className: "w-full py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentPlan === "plus" ? "Renew Plus" : "Upgrade to Plus" })]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `relative rounded-3xl border-2 p-6 flex flex-col justify-between transition-all bg-white ${selectedPlan === "premium" ? "border-[#2a9d8f] shadow-xl ring-2 ring-[#2a9d8f]/20" : "border-[#e8dfd1]"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2a9d8f] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow",
								children: "Unlimited Pro"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold uppercase tracking-wider text-[#2a9d8f]",
										children: "Memora Premium"
									}), currentPlan === "premium" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800",
										children: "Active"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-serif text-3xl font-bold text-[#2b2118]",
											children: ["₹", calculateFinalPrice("premium")]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-[#8c7b6f]",
											children: " / 30 days"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-[#8c7b6f] mt-0.5",
										children: "20 pages/album • all stickers • AI"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-2.5 text-xs text-[#5a483c]",
									children: PLAN_CONFIG.premium.features.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#2a9d8f] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f })]
									}, i))
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-6 pt-4 border-t border-[#e8dfd1]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => handleStartCheckout("premium"),
									className: "w-full py-3 rounded-2xl bg-[#2a9d8f] hover:bg-[#238276] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentPlan === "premium" ? "Renew Premium" : "Upgrade to Premium" })]
								})
							})
						]
					})
				]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-md mx-auto py-2 space-y-6 animate-fade-in",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setIsCheckingOut(false),
							className: "text-xs text-[#8c7b6f] hover:text-[#2b2118] mb-2 flex items-center gap-1",
							children: "← Back to Plans"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-serif text-2xl font-bold text-[#2b2118]",
							children: "Complete Your Subscription"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-0.5",
							children: "Secure payment through Razorpay. Your plan activates after server verification."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white border border-[#e8dfd1] p-4 space-y-2.5 shadow-sm text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center text-[#5a483c]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Plan:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-[#2b2118]",
									children: [PLAN_CONFIG[selectedPlan].name, " (30 Days)"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center text-[#5a483c]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Base Price:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["₹", PLAN_CONFIG[selectedPlan].priceINR] })]
							}),
							coupon.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[#8c7b6f]",
								children: "Referral reward will be validated and applied by the server."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-[#e8dfd1] flex justify-between items-center text-sm font-bold text-[#2b2118]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Amount:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[#e07a5f]",
									children: ["₹", confirmedPrice ?? calculateFinalPrice(selectedPlan)]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "discount-code",
							className: "block text-xs font-semibold text-[#5a483c]",
							children: "Referral discount code (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "discount-code",
							value: coupon,
							onChange: (event) => {
								setCoupon(event.target.value.toUpperCase());
								setConfirmedPrice(null);
							},
							placeholder: "Enter your one-time referral code",
							className: "w-full rounded-xl bg-white border border-[#e8dfd1] px-3 py-2.5 text-xs text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 rounded-2xl bg-[#ebdccc]/50 border border-[#e8dfd1] text-[11px] text-[#6e5d50] space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 font-bold text-[#2b2118]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#2a9d8f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Razorpay secure checkout" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Payment credentials are securely configured by the site owner; they are never entered or stored here." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: isProcessing,
							onClick: () => void handlePayment(),
							className: "w-full py-3.5 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer",
							children: isProcessing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Preparing secure checkout..." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Pay ₹",
								confirmedPrice ?? calculateFinalPrice(selectedPlan),
								" via Razorpay"
							] })] })
						}),
						checkoutError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs text-center",
							children: checkoutError
						}),
						successMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center animate-fade-in",
							children: successMessage
						})
					] })
				]
			})]
		})
	});
}
function AuthModal({ isOpen, onClose, initialMode = "login", onSuccess }) {
	const [mode, setMode] = (0, import_react.useState)(initialMode);
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [displayName, setDisplayName] = (0, import_react.useState)("");
	const [profileName, setProfileName] = (0, import_react.useState)("");
	const [profilePhone, setProfilePhone] = (0, import_react.useState)("");
	const [profileBio, setProfileBio] = (0, import_react.useState)("");
	const [avatarFile, setAvatarFile] = (0, import_react.useState)(null);
	const [avatarPreview, setAvatarPreview] = (0, import_react.useState)("");
	const [isSavingProfile, setIsSavingProfile] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [isAuthenticating, setIsAuthenticating] = (0, import_react.useState)(false);
	const [referralCode] = (0, import_react.useState)(() => typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase() ?? "");
	const currentUser = MemoraStore.getUser();
	(0, import_react.useEffect)(() => {
		if (!isOpen || mode !== "profile") return;
		const user = MemoraStore.getUser();
		setProfileName(user.displayName);
		setProfilePhone(user.phoneNumber ?? "");
		setProfileBio(user.bio ?? "");
		setAvatarPreview(user.avatarUrl ?? "");
		setAvatarFile(null);
		setError("");
		setMessage("");
	}, [isOpen, mode]);
	(0, import_react.useEffect)(() => {
		if (!avatarFile) return;
		const previewUrl = URL.createObjectURL(avatarFile);
		setAvatarPreview(previewUrl);
		return () => URL.revokeObjectURL(previewUrl);
	}, [avatarFile]);
	if (!isOpen) return null;
	const handleSaveProfile = async (event) => {
		event.preventDefault();
		setError("");
		setMessage("");
		if (!profileName.trim()) {
			setError("Please enter your name.");
			return;
		}
		setIsSavingProfile(true);
		try {
			const { session } = await getMongoSession();
			if (!session || session.user.id !== currentUser.id) throw new Error("Sign in again before updating your profile.");
			let avatarUrl = currentUser.avatarUrl;
			if (avatarFile) avatarUrl = await uploadMediaFileToMongo(avatarFile, session.user.id);
			const updatedUser = await updateProfileWithMongo({
				displayName: profileName.trim(),
				phoneNumber: profilePhone.trim(),
				bio: profileBio.trim(),
				...avatarUrl ? { avatarUrl } : {}
			});
			MemoraStore.setUser({
				...currentUser,
				...updatedUser
			});
			setAvatarPreview(updatedUser.avatarUrl ?? "");
			setAvatarFile(null);
			setMessage("Profile updated successfully.");
		} catch (profileError) {
			setError(profileError instanceof Error ? profileError.message : "Unable to save your profile. Please try again.");
		} finally {
			setIsSavingProfile(false);
		}
	};
	const handleAvatarChange = (event) => {
		const file = event.target.files?.[0];
		if (!file) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(file.type)) {
			setError("Choose a JPG, PNG, or WebP image.");
			event.target.value = "";
			return;
		}
		if (file.size > 2097152) {
			setError("Profile photos must be 2 MB or smaller.");
			event.target.value = "";
			return;
		}
		setError("");
		setAvatarFile(file);
		event.target.value = "";
	};
	const handleAuth = async (e) => {
		e.preventDefault();
		setError("");
		setMessage("");
		setIsAuthenticating(true);
		try {
			if (mode === "forgot") {
				if (!email.trim()) {
					setError("Please enter your email address");
					return;
				}
				const recoveryMsg = await resetPasswordWithMongo(email.trim());
				setMessage(recoveryMsg || "Password reset link sent! Check your inbox.");
				setTimeout(() => setMode("login"), 2500);
				return;
			}
			if (!email.trim() || !password) {
				setError("Please enter an email and password");
				return;
			}
			if (mode === "signup") {
				if (!displayName.trim()) {
					setError("Please enter your name");
					return;
				}
				const session = await signUpWithMongo({
					email: email.trim(),
					password,
					displayName: displayName.trim(),
					...referralCode ? { referralCode } : {}
				});
				await saveAuthenticatedProfile(session.user, session.access_token);
				onSuccess?.();
				onClose();
				return;
			}
			const session = await signInWithMongo({
				email: email.trim(),
				password
			});
			await saveAuthenticatedProfile(session.user, session.access_token);
			onSuccess?.();
			onClose();
		} catch (authError) {
			setError(authError instanceof Error ? authError.message : "Authentication failed. Please try again.");
		} finally {
			setIsAuthenticating(false);
		}
	};
	const saveAuthenticatedProfile = async (userProfile, accessToken) => {
		MemoraStore.setUser(userProfile);
		startAlbumCloudSync(userProfile.id);
		try {
			const referralResponse = await fetch("/api/referrals/me", { headers: { authorization: `Bearer ${accessToken}` } });
			const referralData = await referralResponse.json();
			if (!referralResponse.ok || !referralData.plan) throw new Error(referralData.error || "Unable to confirm referral status.");
			const { planExpiresAt: _previousExpiry, ...profile } = MemoraStore.getUser();
			MemoraStore.setUser({
				...profile,
				plan: referralData.plan,
				...referralData.planExpiresAt ? { planExpiresAt: referralData.planExpiresAt } : {}
			});
		} catch (referralError) {
			console.error("Referral attribution could not be completed:", referralError);
			toast.error("Signed in, but referral status could not be confirmed. It will retry when you open Billing.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#e8dfd1] bg-[#faf7f2] p-7 text-[#2b2118] shadow-2xl transition-all",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center mb-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e07a5f]/15 border border-[#e07a5f]/30 text-[#e07a5f] font-serif font-black text-2xl mb-3 shadow-inner",
							children: "M"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-serif text-2xl font-bold tracking-tight text-[#2b2118]",
							children: [
								mode === "login" && "Welcome Back",
								mode === "signup" && "Create Your Scrapbook",
								mode === "forgot" && "Reset Password",
								mode === "profile" && "Your Profile"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[#8c7b6f] mt-1",
							children: [
								mode === "login" && "Sign in to access your private memory albums",
								mode === "signup" && "Start keeping memories with the people you love",
								mode === "forgot" && "Enter your email to receive recovery instructions",
								mode === "profile" && "Manage your account and scrapbook preferences"
							]
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-4 rounded-xl bg-red-100 border border-red-200 px-4 py-2.5 text-xs text-red-700",
					children: error
				}),
				message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-4 rounded-xl bg-emerald-100 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800",
					children: message
				}),
				mode === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-4 p-4 rounded-2xl bg-white border border-[#e8dfd1]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-16 h-16 rounded-full bg-[#e07a5f]/10 border-2 border-[#e07a5f]/40 flex items-center justify-center overflow-hidden",
								children: avatarPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarPreview,
									alt: "",
									className: "w-full h-full rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-7 h-7 text-[#e07a5f]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "truncate font-bold text-[#2b2118] text-base",
										children: profileName || currentUser.displayName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#8c7b6f]",
										children: currentUser.email
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-[#e07a5f]/10 text-[#e07a5f] text-[11px] font-semibold uppercase",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }),
											currentUser.plan,
											" Plan"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-2 block cursor-pointer text-xs font-semibold text-[#e07a5f] hover:underline",
										children: ["Choose profile photo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "image/jpeg,image/png,image/webp",
											onChange: handleAvatarChange,
											className: "sr-only"
										})]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (event) => void handleSaveProfile(event),
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-[#5a483c]",
									children: ["Display name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										maxLength: 60,
										value: profileName,
										onChange: (event) => setProfileName(event.target.value),
										className: "mt-1 w-full rounded-xl border border-[#e8dfd1] bg-white px-3 py-2.5 text-xs text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-[#5a483c]",
									children: ["Phone number (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										autoComplete: "tel",
										maxLength: 30,
										value: profilePhone,
										onChange: (event) => setProfilePhone(event.target.value),
										placeholder: "+1 555 123 4567",
										className: "mt-1 w-full rounded-xl border border-[#e8dfd1] bg-white px-3 py-2.5 text-xs text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-[#5a483c]",
									children: [
										"Bio (optional)",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											maxLength: 240,
											rows: 3,
											value: profileBio,
											onChange: (event) => setProfileBio(event.target.value),
											placeholder: "A little about you...",
											className: "mt-1 w-full resize-y rounded-xl border border-[#e8dfd1] bg-white px-3 py-2.5 text-xs text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-1 block text-right text-[10px] font-normal text-[#8c7b6f]",
											children: [profileBio.length, "/240"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] leading-4 text-[#8c7b6f]",
									children: "Photos are limited to 2 MB. Uploaded profile photos use a public URL so they can appear in shared scrapbook profiles."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: isSavingProfile,
									className: "w-full rounded-xl bg-[#e07a5f] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#cf6a4f] disabled:cursor-wait disabled:opacity-60",
									children: isSavingProfile ? "Saving profile..." : "Save profile"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									const finishSignOut = () => {
										stopAlbumCloudSync();
										MemoraStore.clearUser();
										setMode("login");
									};
									signOutWithMongo().then(finishSignOut, (signOutError) => {
										setError(signOutError instanceof Error ? signOutError.message : "Sign out failed.");
									});
								},
								className: "flex-1 py-2.5 rounded-xl border border-[#e8dfd1] bg-white text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors",
								children: "Sign Out"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "flex-1 py-2.5 rounded-xl bg-[#2b2118] text-white text-xs font-semibold hover:bg-black transition-colors",
								children: "Done"
							})]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleAuth,
					className: "space-y-4",
					children: [
						mode === "signup" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-[#5a483c] mb-1",
							children: "Your Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "absolute left-3.5 top-3 w-4 h-4 text-[#8c7b6f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: displayName,
								onChange: (e) => setDisplayName(e.target.value),
								placeholder: "Your name",
								className: "w-full rounded-xl bg-white border border-[#e8dfd1] pl-10 pr-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
							})]
						})] }),
						mode === "signup" && referralCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800",
							children: [
								"Referral code ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: referralCode }),
								" will be applied after email verification."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-[#5a483c] mb-1",
							children: "Email Address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "absolute left-3.5 top-3 w-4 h-4 text-[#8c7b6f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								required: true,
								value: email,
								onChange: (e) => setEmail(e.target.value),
								placeholder: "name@example.com",
								className: "w-full rounded-xl bg-white border border-[#e8dfd1] pl-10 pr-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
							})]
						})] }),
						mode !== "forgot" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-[#5a483c]",
								children: "Password"
							}), mode === "login" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setMode("forgot"),
								className: "text-[11px] text-[#e07a5f] hover:underline",
								children: "Forgot?"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "absolute left-3.5 top-3 w-4 h-4 text-[#8c7b6f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								required: true,
								value: password,
								onChange: (e) => setPassword(e.target.value),
								placeholder: "••••••••",
								className: "w-full rounded-xl bg-white border border-[#e8dfd1] pl-10 pr-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: isAuthenticating,
							className: "w-full py-3 rounded-xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md mt-2 flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isAuthenticating ? "Please wait..." : mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-center pt-2 text-xs text-[#8c7b6f]",
							children: mode === "login" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"Don't have an account yet?",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setMode("signup"),
									className: "font-bold text-[#e07a5f] hover:underline",
									children: "Create one"
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"Already have an account?",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setMode("login"),
									className: "font-bold text-[#e07a5f] hover:underline",
									children: "Sign in"
								})
							] })
						})
					]
				})
			]
		})
	});
}
//#endregion
export { PricingModal as n, AuthModal as t };
