import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GeneratedStoreConfig, StoreProduct } from '../../services/ai.service';
import { colors } from '../../theme/colors';
import { borderRadius, shadows, spacing } from '../../theme/spacing';

interface StoreRendererMobileProps {
  config: GeneratedStoreConfig;
  onCartCountChange?: (count: number) => void;
}

export const StoreRendererMobile: React.FC<StoreRendererMobileProps> = ({ config }) => {
  const [cart, setCart] = useState<Array<{ product: StoreProduct; quantity: number }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

  const {
    brand = { name: 'DropPilot Store', tagline: 'Curated Goods', slug: 'droppilot-store', description: '', category: 'General' },
    theme = {
      primaryColor: '#0F172A',
      accentColor: '#635BFF',
      backgroundColor: '#FFFFFF',
      cardBackgroundColor: '#F8FAFC',
      textColor: '#0F172A',
    },
    header = {
      showAnnouncement: true,
      announcementText: '⚡ Free Express Worldwide Shipping on Orders Over $100',
      logoText: brand.name,
      navLinks: [{ label: 'Products', href: '#products' }],
    },
    sections = [],
    sampleProducts = [],
  } = config;

  const heroSection = sections.find((s) => s.type === 'hero' && s.enabled !== false);
  const promoSection = sections.find((s) => s.type === 'promo_banner' && s.enabled !== false);
  const reviewsSection = sections.find((s) => s.type === 'reviews' && s.enabled !== false);
  const aboutSection = sections.find((s) => s.type === 'about' && s.enabled !== false);
  const contactSection = sections.find((s) => s.type === 'contact' && s.enabled !== false);
  const newsletterSection = sections.find((s) => s.type === 'newsletter' && s.enabled !== false);

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: StoreProduct) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.title === product.title);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    Alert.alert('Added to Cart', `${product.title} has been added to your shopping bag.`, [
      { text: 'View Bag', onPress: () => setIsCartOpen(true) },
      { text: 'Continue Shopping', style: 'cancel' },
    ]);
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const filteredProducts = sampleProducts.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor || '#FFFFFF' }]}>
      {/* 1. Top Announcement Bar */}
      {header.showAnnouncement && (
        <View style={[styles.announcementBar, { backgroundColor: theme.primaryColor || '#0F172A' }]}>
          <Text style={styles.announcementText} numberOfLines={1}>
            {header.announcementText}
          </Text>
        </View>
      )}

      {/* 2. Store Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.logoText, { color: theme.primaryColor || '#0F172A' }]} numberOfLines={1}>
            {header.logoText || brand.name}
          </Text>
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={12} color={colors.success} />
            <Text style={styles.verifiedText}>Verified</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => setIsCartOpen(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="bag-handle-outline" size={20} color={theme.primaryColor || '#0F172A'} />
            {cartItemCount > 0 && (
              <View style={[styles.cartBadge, { backgroundColor: theme.accentColor || '#635BFF' }]}>
                <Text style={styles.cartBadgeText}>{cartItemCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={16} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${brand.name} catalog...`}
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* 3. HERO SECTION */}
        {heroSection && (
          <View style={[styles.heroCard, { backgroundColor: theme.cardBackgroundColor || '#F8FAFC' }]}>
            {heroSection.data?.badgeText && (
              <View style={[styles.heroPill, { borderColor: theme.accentColor || '#635BFF' }]}>
                <Ionicons name="sparkles" size={11} color={theme.accentColor || '#635BFF'} />
                <Text style={[styles.heroPillText, { color: theme.accentColor || '#635BFF' }]}>
                  {heroSection.data.badgeText}
                </Text>
              </View>
            )}

            <Text style={[styles.heroHeadline, { color: theme.textColor || '#0F172A' }]}>
              {heroSection.data?.headline || brand.tagline || 'Curated Products For Modern Living'}
            </Text>

            <Text style={styles.heroSubheadline}>
              {heroSection.data?.subheadline || brand.description || 'Premium quality dropshipping products shipped worldwide with tracking.'}
            </Text>

            <View style={styles.heroActionRow}>
              <TouchableOpacity
                style={[styles.heroPrimaryBtn, { backgroundColor: theme.accentColor || '#635BFF' }]}
                onPress={() => {
                  Alert.alert(brand.name, 'Browsing featured collection.');
                }}
              >
                <Text style={styles.heroPrimaryBtnText}>
                  {heroSection.data?.buttonText || 'Shop Collection'}
                </Text>
                <Ionicons name="arrow-forward" size={14} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* 4. PRODUCTS SECTION */}
        <View style={styles.productsSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.textColor || '#0F172A' }]}>
                Featured Collection
              </Text>
              <Text style={styles.sectionSubtitle}>
                {filteredProducts.length} high-margin verified dropshipping items
              </Text>
            </View>
            <View style={styles.syncBadge}>
              <Ionicons name="sync-circle" size={14} color={colors.success} />
              <Text style={styles.syncText}>Live Sync</Text>
            </View>
          </View>

          <View style={styles.productGrid}>
            {filteredProducts.map((product, idx) => {
              const imageUrl = product.images?.[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500';
              const discount =
                product.compareAtPrice && product.compareAtPrice > product.price
                  ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
                  : null;

              return (
                <View
                  key={product.id || `prod-${idx}`}
                  style={[styles.productCard, { backgroundColor: theme.cardBackgroundColor || '#FFFFFF' }]}
                >
                  <View style={styles.imageWrapper}>
                    <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode="cover" />
                    {discount && (
                      <View style={[styles.discountBadge, { backgroundColor: theme.accentColor || '#635BFF' }]}>
                        <Text style={styles.discountBadgeText}>-{discount}%</Text>
                      </View>
                    )}
                    {product.badge && (
                      <View style={styles.customBadge}>
                        <Text style={styles.customBadgeText}>{product.badge}</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.productDetails}>
                    <Text style={styles.productCategory}>{product.category || brand.category}</Text>
                    <Text style={styles.productTitle} numberOfLines={2}>
                      {product.title}
                    </Text>

                    <View style={styles.priceRow}>
                      <Text style={[styles.price, { color: theme.primaryColor || '#0F172A' }]}>
                        ${product.price.toFixed(2)}
                      </Text>
                      {product.compareAtPrice && (
                        <Text style={styles.comparePrice}>${product.compareAtPrice.toFixed(2)}</Text>
                      )}
                    </View>

                    <TouchableOpacity
                      style={[styles.addToCartBtn, { backgroundColor: theme.primaryColor || '#0F172A' }]}
                      onPress={() => handleAddToCart(product)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="add" size={16} color={colors.white} />
                      <Text style={styles.addToCartText}>Add to Bag</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* 5. PROMO BANNER */}
        {promoSection && (
          <View style={[styles.promoCard, { backgroundColor: theme.primaryColor || '#0F172A' }]}>
            <View style={styles.promoBadge}>
              <Text style={styles.promoBadgeText}>LIMITED OFFER</Text>
            </View>
            <Text style={styles.promoHeadline}>
              {promoSection.data?.headline || 'Summer Flash Sale: Up to 40% Off'}
            </Text>
            <Text style={styles.promoCode}>
              Use Code: <Text style={{ color: theme.accentColor || '#635BFF', fontWeight: '900' }}>
                {promoSection.data?.code || 'DROP2026'}
              </Text>
            </Text>
          </View>
        )}

        {/* 6. VERIFIED REVIEWS */}
        {reviewsSection && reviewsSection.data?.reviews && (
          <View style={styles.reviewsSection}>
            <Text style={[styles.sectionTitle, { color: theme.textColor || '#0F172A' }]}>
              Verified Customer Reviews
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.reviewsScroll}>
              {reviewsSection.data.reviews.map((rev: any, idx: number) => (
                <View key={idx} style={styles.reviewCard}>
                  <View style={styles.starsRow}>
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Ionicons key={i} name="star" size={13} color="#F59E0B" />
                    ))}
                  </View>
                  <Text style={styles.reviewText}>"{rev.comment || 'Exceptional quality and fast shipping!'}"</Text>
                  <View style={styles.reviewerRow}>
                    <Text style={styles.reviewerName}>{rev.author || 'Verified Buyer'}</Text>
                    <Ionicons name="checkmark-circle" size={13} color={colors.success} />
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* 7. ABOUT BRAND SECTION */}
        {aboutSection && (
          <View style={[styles.aboutCard, { backgroundColor: theme.cardBackgroundColor || '#F8FAFC' }]}>
            <View style={[styles.sectionBadge, { borderColor: theme.accentColor || '#635BFF' }]}>
              <Text style={[styles.sectionBadgeText, { color: theme.accentColor || '#635BFF' }]}>ABOUT BRAND</Text>
            </View>
            <Text style={[styles.sectionTitle, { color: theme.textColor || '#0F172A', marginBottom: spacing.xs }]}>
              {aboutSection.data?.title || `About ${brand.name}`}
            </Text>
            <Text style={styles.aboutContent}>
              {aboutSection.data?.content || brand.description}
            </Text>
            {Array.isArray(aboutSection.data?.highlights) && (
              <View style={styles.aboutHighlightsGrid}>
                {aboutSection.data.highlights.map((h: string, i: number) => (
                  <View key={i} style={styles.highlightPill}>
                    <Ionicons name="checkmark-circle" size={14} color={theme.accentColor || '#635BFF'} />
                    <Text style={styles.highlightPillText}>{h}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* 8. CONTACT & SUPPORT SECTION */}
        {contactSection && (
          <View style={[styles.contactCard, { backgroundColor: theme.cardBackgroundColor || '#F8FAFC' }]}>
            <View style={[styles.sectionBadge, { borderColor: theme.accentColor || '#635BFF' }]}>
              <Text style={[styles.sectionBadgeText, { color: theme.accentColor || '#635BFF' }]}>CONTACT</Text>
            </View>
            <Text style={[styles.sectionTitle, { color: theme.textColor || '#0F172A', marginBottom: spacing.xs }]}>
              {contactSection.data?.title || 'Customer Concierge'}
            </Text>
            <View style={styles.contactDetailsList}>
              {contactSection.data?.email && (
                <View style={styles.contactItemRow}>
                  <Ionicons name="mail" size={15} color={theme.accentColor || '#635BFF'} />
                  <Text style={styles.contactItemText}>{contactSection.data.email}</Text>
                </View>
              )}
              {contactSection.data?.supportHours && (
                <View style={styles.contactItemRow}>
                  <Ionicons name="time" size={15} color={theme.accentColor || '#635BFF'} />
                  <Text style={styles.contactItemText}>{contactSection.data.supportHours}</Text>
                </View>
              )}
              {contactSection.data?.address && (
                <View style={styles.contactItemRow}>
                  <Ionicons name="location" size={15} color={theme.accentColor || '#635BFF'} />
                  <Text style={styles.contactItemText}>{contactSection.data.address}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 9. NEWSLETTER */}
        <View style={styles.newsletterCard}>
          <Ionicons name="mail-outline" size={24} color={theme.accentColor || '#635BFF'} />
          <Text style={styles.newsletterTitle}>Stay Connected</Text>
          <Text style={styles.newsletterSubtitle}>Subscribe to receive secret discount codes and first access to new drops.</Text>
          {newsletterSubmitted ? (
            <View style={styles.newsletterSuccess}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.newsletterSuccessText}>Thank you! You are on the VIP drop list.</Text>
            </View>
          ) : (
            <View style={styles.newsletterInputRow}>
              <TextInput
                style={styles.newsletterInput}
                placeholder="Enter email address"
                placeholderTextColor={colors.textMuted}
                value={newsletterEmail}
                onChangeText={setNewsletterEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <TouchableOpacity
                style={[styles.newsletterBtn, { backgroundColor: theme.accentColor || '#635BFF' }]}
                onPress={() => {
                  if (newsletterEmail.includes('@')) {
                    setNewsletterSubmitted(true);
                  } else {
                    Alert.alert('Invalid Email', 'Please enter a valid email address.');
                  }
                }}
              >
                <Text style={styles.newsletterBtnText}>Join</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 8. FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>{brand.name}</Text>
          <Text style={styles.footerTagline}>{brand.tagline}</Text>
          <View style={styles.trustBadgesRow}>
            <View style={styles.trustBadgeItem}>
              <Ionicons name="shield-checkmark-outline" size={14} color={colors.textMuted} />
              <Text style={styles.trustBadgeText}>SSL Secure Checkout</Text>
            </View>
            <View style={styles.trustBadgeItem}>
              <Ionicons name="airplane-outline" size={14} color={colors.textMuted} />
              <Text style={styles.trustBadgeText}>Worldwide Delivery</Text>
            </View>
          </View>
          <Text style={styles.footerCopyright}>
            Powered by DropPilot Multi-Tenant SaaS Engine © 2026
          </Text>
        </View>
      </ScrollView>

      {/* Cart Bottom Sheet / Modal */}
      <Modal visible={isCartOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.cartModal}>
            <View style={styles.cartHeader}>
              <View style={styles.cartHeaderTitleRow}>
                <Ionicons name="bag-handle" size={20} color={colors.textPrimary} />
                <Text style={styles.cartTitle}>Shopping Bag ({cartItemCount})</Text>
              </View>
              <TouchableOpacity onPress={() => setIsCartOpen(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {cart.length === 0 ? (
              <View style={styles.emptyCartBox}>
                <Ionicons name="bag-outline" size={48} color={colors.textMuted} />
                <Text style={styles.emptyCartTitle}>Your bag is empty</Text>
                <Text style={styles.emptyCartSub}>Add items from the store catalog to proceed to checkout.</Text>
              </View>
            ) : (
              <ScrollView style={styles.cartItemsList}>
                {cart.map((item, idx) => (
                  <View key={idx} style={styles.cartItemRow}>
                    <Image
                      source={{ uri: item.product.images?.[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500' }}
                      style={styles.cartItemImage}
                    />
                    <View style={styles.cartItemInfo}>
                      <Text style={styles.cartItemTitle} numberOfLines={1}>{item.product.title}</Text>
                      <Text style={styles.cartItemPrice}>${(item.product.price * item.quantity).toFixed(2)}</Text>
                      <View style={styles.qtyControlRow}>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(idx, -1)}>
                          <Ionicons name="remove" size={14} color={colors.textPrimary} />
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{item.quantity}</Text>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(idx, 1)}>
                          <Ionicons name="add" size={14} color={colors.textPrimary} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}

            {cart.length > 0 && (
              <View style={styles.cartFooter}>
                <View style={styles.cartTotalRow}>
                  <Text style={styles.cartTotalLabel}>Subtotal</Text>
                  <Text style={styles.cartTotalValue}>${cartTotal.toFixed(2)}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.checkoutBtn, { backgroundColor: theme.accentColor || '#635BFF' }]}
                  onPress={() => {
                    setIsCartOpen(false);
                    Alert.alert(
                      'One-Click Checkout Ready',
                      `Simulated checkout for ${cartItemCount} items totaling $${cartTotal.toFixed(2)}. Integrated with Razorpay & Stripe on production storefront.`,
                      [{ text: 'OK' }]
                    );
                  }}
                >
                  <Ionicons name="lock-closed" size={16} color={colors.white} />
                  <Text style={styles.checkoutBtnText}>Checkout (${cartTotal.toFixed(2)})</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  announcementBar: {
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  announcementText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.successBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.successText,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartButton: {
    position: 'relative',
    padding: spacing.xs,
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  cartBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    backgroundColor: colors.cardSecondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    fontSize: 13,
    color: colors.textPrimary,
  },
  heroCard: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  heroPillText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  heroHeadline: {
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 28,
    letterSpacing: -0.5,
    marginBottom: spacing.xs,
  },
  heroSubheadline: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  heroActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
  },
  heroPrimaryBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  productsSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  syncText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.successText,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  productCard: {
    width: '47.5%',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: 140,
    backgroundColor: colors.cardSecondary,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.xs,
  },
  discountBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  customBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.xs,
  },
  customBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
  },
  productDetails: {
    padding: spacing.sm + 2,
  },
  productCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  productTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginVertical: 4,
    minHeight: 34,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.sm,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
  },
  comparePrice: {
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 7,
    borderRadius: borderRadius.sm,
  },
  addToCartText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  promoCard: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  promoBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginBottom: spacing.xs,
  },
  promoBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  promoHeadline: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  promoCode: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  reviewsSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  reviewsScroll: {
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  reviewCard: {
    width: 220,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.sm,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: 6,
  },
  reviewText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 16,
    marginBottom: 8,
  },
  reviewerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewerName: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  aboutCard: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  aboutContent: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  aboutHighlightsGrid: {
    gap: spacing.xs + 2,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  highlightPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  contactCard: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  contactDetailsList: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  contactItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactItemText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  sectionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
  },
  sectionBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  newsletterCard: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.cardSecondary,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  newsletterTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  newsletterSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginVertical: spacing.xs,
  },
  newsletterInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    marginTop: spacing.sm,
  },
  newsletterInput: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    fontSize: 12,
    color: colors.textPrimary,
  },
  newsletterBtn: {
    paddingVertical: 9,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
  },
  newsletterBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  newsletterSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
  },
  newsletterSuccessText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.successText,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  footerBrand: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  footerTagline: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  trustBadgesRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  trustBadgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustBadgeText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  footerCopyright: {
    fontSize: 10,
    color: colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  cartModal: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '75%',
  },
  cartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  cartHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cartTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  emptyCartBox: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
  },
  emptyCartTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  emptyCartSub: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  cartItemsList: {
    paddingVertical: spacing.md,
    maxHeight: 280,
  },
  cartItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.borderLight,
  },
  cartItemImage: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.cardSecondary,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cartItemPrice: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  qtyControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 4,
  },
  qtyBtn: {
    width: 22,
    height: 22,
    borderRadius: borderRadius.xs,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cartFooter: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  cartTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cartTotalLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  cartTotalValue: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  checkoutBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
});
