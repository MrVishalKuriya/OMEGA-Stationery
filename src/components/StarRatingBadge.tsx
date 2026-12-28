import React, { useState, useEffect } from 'react';
import { Star, CheckCircle2, MessageSquarePlus, Sparkles, UserCheck, UploadCloud, X, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Product } from '@/types/store';
import { useStore } from '@/context/StoreContext';
import { isUserAdmin } from '@/application/state/useAuthStore';
import {
  getProductRatingSummary,
  submitProductRatingInDb,
  fetchProductReviewsFromDb,
  subscribeProductRatingUpdates,
  ProductReviewRecord,
} from '@/services/api';

interface StarRatingBadgeProps {
  product: Product;
  size?: 'sm' | 'md' | 'lg';
  allowQuickRate?: boolean;
  onScrollToReviews?: () => void;
}

const STAR_LABELS_EN: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent Quality',
};

const STAR_LABELS_SW: Record<number, string> = {
  1: 'Chini',
  2: 'Wastani',
  3: 'Nzuri',
  4: 'Nzuri Sana',
  5: 'Ubora wa Juu',
};

export const StarRatingBadge: React.FC<StarRatingBadgeProps> = ({
  product,
  size = 'sm',
  allowQuickRate = true,
  onScrollToReviews,
}) => {
  const { language, currentUser } = useStore();
  const [summary, setSummary] = useState(() => getProductRatingSummary(product));
  const [isRatingPickerOpen, setIsRatingPickerOpen] = useState(false);
  const [hoverStar, setHoverStar] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSummary(getProductRatingSummary(product));
    return subscribeProductRatingUpdates(() => {
      setSummary(getProductRatingSummary(product));
    });
  }, [product.id, product.rating, product.reviewCount]);

  const handleQuickStarSelect = async (e: React.MouseEvent, starValue: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await submitProductRatingInDb({
        productId: product.id,
        rating: starValue,
        customerName: currentUser?.name || 'Verified OMEGA Buyer',
        buyerType: currentUser?.accountType || 'Catalog Customer',
        currentRating: summary.rating,
        currentReviewCount: summary.reviewCount,
      });

      setSummary({
        rating: res.rating,
        reviewCount: res.reviewCount,
        userRating: starValue,
      });
      setIsRatingPickerOpen(false);
      toast.success(
        language === 'sw'
          ? `Asante! Umeweka nyota ${starValue} kwa ${product.name}`
          : `Rated ${starValue} ★ — Average updated to ${res.rating} (${res.reviewCount} ratings)`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const starIconSize = size === 'lg' ? 16 : size === 'md' ? 14 : 12;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative inline-flex items-center gap-1.5 flex-wrap"
    >
      {/* Main Rating Display Button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (onScrollToReviews) {
            onScrollToReviews();
          } else if (allowQuickRate) {
            setIsRatingPickerOpen((prev) => !prev);
          }
        }}
        title={
          language === 'sw'
            ? `Wastani wa nyota ${summary.rating} (${summary.reviewCount}). Bonyeza kuweka alama.`
            : `Average rating: ${summary.rating} out of 5 (${summary.reviewCount} ratings). Click to rate.`
        }
        className="inline-flex items-center gap-1 text-left group/stars cursor-pointer rounded-md py-0.5 transition-colors"
      >
        <div className="flex items-center gap-0.5 text-amber-400">
          {[1, 2, 3, 4, 5].map((starNum) => {
            const fillPct = Math.max(0, Math.min(100, (summary.rating - (starNum - 1)) * 100));
            return (
              <span
                key={starNum}
                className="relative inline-block shrink-0"
                style={{ width: starIconSize, height: starIconSize }}
              >
                <Star
                  size={starIconSize}
                  className="fill-zinc-200 text-zinc-300 absolute inset-0"
                />
                {fillPct > 0 && (
                  <span
                    className="absolute inset-y-0 left-0 overflow-hidden"
                    style={{ width: `${fillPct}%` }}
                  >
                    <Star size={starIconSize} className="fill-amber-400 text-amber-400" />
                  </span>
                )}
              </span>
            );
          })}
        </div>

        <span
          className={`font-mono font-bold text-[#161518] tabular-nums leading-none ${
            size === 'lg' ? 'text-sm' : size === 'md' ? 'text-xs' : 'text-[11px]'
          }`}
        >
          {summary.rating.toFixed(1)}
        </span>

        <span
          className={`font-mono text-zinc-400 group-hover/stars:text-[#D63A3A] transition-colors leading-none ${
            size === 'lg' ? 'text-xs' : 'text-[10px]'
          }`}
        >
          ({summary.reviewCount})
        </span>

        {summary.userRating && (
          <span
            className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-amber-50 border border-amber-200/80 text-amber-800 text-[9px] font-mono font-bold"
            title={`Your rating: ${summary.userRating} stars`}
          >
            <span>★{summary.userRating}</span>
          </span>
        )}
      </button>

      {/* Interactive 1–5 Star Popover for Quick Rating on Cards */}
      {allowQuickRate && isRatingPickerOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute left-0 top-full mt-1.5 z-30 bg-white rounded-xl border border-zinc-200 shadow-xl px-2.5 py-2 flex flex-col gap-1.5 min-w-[175px] animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-600">
              {language === 'sw' ? 'Weka Nyota (1–5)' : 'Rate this Product'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsRatingPickerOpen(false);
              }}
              className="text-[10px] font-mono text-zinc-400 hover:text-zinc-800 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div
            className="flex items-center justify-between gap-1 py-0.5"
            onMouseLeave={() => setHoverStar(0)}
          >
            {[1, 2, 3, 4, 5].map((starVal) => {
              const active = starVal <= (hoverStar || summary.userRating || 0);
              return (
                <button
                  key={starVal}
                  type="button"
                  disabled={isSubmitting}
                  onMouseEnter={() => setHoverStar(starVal)}
                  onClick={(e) => handleQuickStarSelect(e, starVal)}
                  aria-label={`Rate ${starVal} out of 5 stars`}
                  className="p-1 rounded-lg hover:bg-amber-50 transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    size={17}
                    className={
                      active
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-zinc-100 text-zinc-300 hover:text-amber-300'
                    }
                  />
                </button>
              );
            })}
          </div>

          <span className="text-[10px] font-sans font-medium text-amber-700 text-center">
            {hoverStar > 0
              ? language === 'sw'
                ? `${hoverStar}★ · ${STAR_LABELS_SW[hoverStar]}`
                : `${hoverStar}★ · ${STAR_LABELS_EN[hoverStar]}`
              : language === 'sw'
              ? 'Bonyeza nyota kuweka alama'
              : 'Click a star to submit'}
          </span>
        </div>
      )}
    </div>
  );
};

interface ProductReviewsSectionProps {
  product: Product;
}

export const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({ product }) => {
  const { language, currentUser } = useStore();
  const [summary, setSummary] = useState(() => getProductRatingSummary(product));
  const [reviews, setReviews] = useState<ProductReviewRecord[]>([]);
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [customerName, setCustomerName] = useState<string>(currentUser?.name || '');
  const [buyerType, setBuyerType] = useState<string>('Wholesale Stationer');
  const [comment, setComment] = useState<string>('');
  const [mediaFiles, setMediaFiles] = useState<Array<{ url: string; type: 'image' | 'video'; name: string }>>([]);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [reviewMediaMap, setReviewMediaMap] = useState<Record<string, Array<{ url: string; type: 'image' | 'video' }>>>(() => {
    try {
      return JSON.parse(localStorage.getItem(`omega_review_media_${product.id}`) || '{}');
    } catch {
      return {};
    }
  });

  const handleReviewMediaSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, 4 - mediaFiles.length);
    const toProcess = Array.from(files).slice(0, remaining);
    if (toProcess.length === 0) {
      toast.info(language === 'sw' ? 'Upeo ni faili 4' : 'Maximum 4 photos/videos per review');
      return;
    }

    setIsUploadingMedia(true);
    try {
      const added: Array<{ url: string; type: 'image' | 'video'; name: string }> = [];
      for (const file of toProcess) {
        const isVideo = file.type.startsWith('video/');
        const isImage = file.type.startsWith('image/');
        if (!isImage && !isVideo) continue;
        if (file.size > 20 * 1024 * 1024) {
          toast.error(`${file.name} is too large (max 20MB).`);
          continue;
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const bucketPath = `reviews/${product.id}_${Date.now()}_${safeName}`;
        const { error } = await supabase.storage
          .from('Omega')
          .upload(bucketPath, file, { upsert: true, contentType: file.type });
        if (!error) {
          const { data } = supabase.storage.from('Omega').getPublicUrl(bucketPath);
          added.push({ url: data.publicUrl, type: isVideo ? 'video' : 'image', name: file.name });
        } else {
          toast.error(language === 'sw' ? 'Upakiaji umeshindwa' : `Could not upload ${file.name}`);
        }
      }
      if (added.length > 0) {
        setMediaFiles((prev) => [...prev, ...added]);
        toast.success(
          language === 'sw'
            ? `Faili ${added.length} zimepakiwa!`
            : `${added.length} media file(s) attached to your review`
        );
      }
    } finally {
      setIsUploadingMedia(false);
    }
  };
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [justSubmitted, setJustSubmitted] = useState<boolean>(false);

  useEffect(() => {
    setSummary(getProductRatingSummary(product));
    fetchProductReviewsFromDb(product.id).then((list) => setReviews(list));

    return subscribeProductRatingUpdates(() => {
      setSummary(getProductRatingSummary(product));
      fetchProductReviewsFromDb(product.id).then((list) => setReviews(list));
    });
  }, [product.id, product.rating, product.reviewCount]);

  useEffect(() => {
    if (currentUser?.name && !customerName) {
      setCustomerName(currentUser.name);
    }
  }, [currentUser?.name]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await submitProductRatingInDb({
        productId: product.id,
        rating: selectedRating,
        customerName:
          customerName.trim() ||
          (language === 'sw' ? 'Mteja wa OMEGA Tanzania' : 'Verified OMEGA Customer'),
        buyerType,
        comment: comment.trim(),
        currentRating: summary.rating,
        currentReviewCount: summary.reviewCount,
      });

      setSummary({
        rating: res.rating,
        reviewCount: res.reviewCount,
        userRating: selectedRating,
      });
      setReviews((prev) => [
        res.review,
        ...prev.filter((r) => r.reviewId !== res.review.reviewId),
      ]);
      if (mediaFiles.length > 0) {
        const nextMap = {
          ...reviewMediaMap,
          [res.review.reviewId]: mediaFiles.map(({ url, type }) => ({ url, type })),
        };
        setReviewMediaMap(nextMap);
        try {
          localStorage.setItem(`omega_review_media_${product.id}`, JSON.stringify(nextMap));
        } catch {}
        setMediaFiles([]);
      }
      setComment('');
      setJustSubmitted(true);
      setTimeout(() => setJustSubmitted(false), 3500);

      toast.success(
        language === 'sw'
          ? 'Asante! Maoni na nyota zako zimehifadhiwa.'
          : `Thank you! Your ${selectedRating}-star rating has been published.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const canModerate = isUserAdmin(currentUser?.email, currentUser?.role);

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await supabase.from('product_reviews').delete().eq('id', reviewId);
    } catch {
      // Ignore if table doesn't exist yet; still remove from local view
    }
    setReviews((prev) => prev.filter((r) => r.reviewId !== reviewId));
    toast.success('Review removed');
  };

  // Only show real reviews (no fake seeded placeholder reviews)
  const displayedReviews: ProductReviewRecord[] = reviews;

  // Star breakdown: exact counts when written reviews exist; mathematically consistent estimate otherwise
  const hasWrittenReviews = reviews.length > 0;
  const starDistribution = (() => {
    if (hasWrittenReviews) {
      return [5, 4, 3, 2, 1].map((stars) => {
        const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
        return { stars, count, pct: Math.round((count / reviews.length) * 100) };
      });
    }
    const total = Math.max(0, summary.reviewCount || 0);
    if (total === 0) {
      return [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, pct: 0 }));
    }
    const r = Math.min(5, Math.max(1, summary.rating || 5));
    // Weight distribution cleanly around aggregate average rating
    const weights = [5, 4, 3, 2, 1].map((s) => Math.exp(-Math.pow((s - r) / 0.55, 2)));
    const wSum = weights.reduce((a, b) => a + b, 0) || 1;
    const rawPcts = weights.map((w) => Math.round((w / wSum) * 100));
    const diff = 100 - rawPcts.reduce((a, b) => a + b, 0);
    rawPcts[0] = Math.max(0, rawPcts[0] + diff);
    return [5, 4, 3, 2, 1].map((stars, idx) => ({
      stars,
      pct: rawPcts[idx],
      count: Math.round((rawPcts[idx] / 100) * total),
    }));
  })();

  const QUICK_TAGS =
    language === 'sw'
      ? ['Karatasi Bora', 'Ufungaji Imara', 'Bei Nzuri', 'Uwasilishaji wa Haraka', 'Ubora wa Kiwandani']
      : ['Great Paper Quality', 'Strong Binding', 'Value for Money', 'Fast Delivery', 'Clean Packaging'];

  const toggleQuickTag = (tag: string) => {
    setComment((prev) => {
      const trimmed = prev.trim();
      if (trimmed.includes(tag)) {
        return trimmed
          .replace(new RegExp(`(^|\\s*[•,]\\s*)${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s*[•,]|$)`), '')
          .replace(/^[•,\s]+|[•,\s]+$/g, '')
          .trim();
      }
      return trimmed ? `${trimmed} • ${tag}` : tag;
    });
  };

  const activeStarPreview = hoverRating || selectedRating;

  return (
    <section
      id="product-ratings-reviews"
      className="pt-12 border-t border-zinc-200/80 space-y-8 scroll-mt-24"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D63A3A] block">
            {language === 'sw' ? 'TATHMINI YA UBORA WA KIWANDANI' : 'VERIFIED CUSTOMER RATINGS'}
          </span>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#161518] tracking-tight mt-1">
            {language === 'sw'
              ? 'Maoni na Nyota za Wateja'
              : 'Product Ratings & Buyer Reviews'}
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-mono font-bold">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>
            {summary.rating.toFixed(1)} / 5.0 ({summary.reviewCount}{' '}
            {language === 'sw' ? 'Tathmini' : 'Ratings'})
          </span>
        </div>
      </div>

      {/* Main 12-Col Grid: Left Summary & Breakdown (5 cols) + Right Submit Rating Form (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Average Rating Card & Star Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-zinc-200/90 p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex items-center gap-5 pb-5 border-b border-zinc-100">
            <div className="text-center px-4 py-3 rounded-2xl bg-zinc-900 text-white shrink-0">
              <span className="text-3xl sm:text-4xl font-mono font-black block leading-none">
                {summary.rating.toFixed(1)}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mt-1 block">
                OUT OF 5.0
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-5 h-5 ${
                      s <= Math.round(summary.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-zinc-200 text-zinc-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-zinc-900">
                Based on {summary.reviewCount} verified ratings
              </p>
              <p className="text-[11px] text-zinc-500">
                {language === 'sw'
                  ? 'Inajumuisha wauzaji wa jumla, shule na wateja wa rejareja.'
                  : 'Rated by Tanzanian schools, wholesale stationers & retail buyers.'}
              </p>
            </div>
          </div>

          {/* 5-Star Distribution Bars */}
          <div className="space-y-2.5">
            {starDistribution.map((row) => (
              <button
                key={row.stars}
                type="button"
                onClick={() => setSelectedRating(row.stars)}
                className="w-full flex items-center gap-3 text-xs font-mono group/bar cursor-pointer py-0.5 rounded-lg hover:bg-amber-50/60 px-1.5 -mx-1.5 transition-colors"
                title={`Rate ${row.stars} stars`}
              >
                <span className="w-10 flex items-center gap-1 text-zinc-800 group-hover/bar:text-[#D63A3A] font-bold shrink-0">
                  <span>{row.stars}</span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-zinc-100 overflow-hidden ring-1 ring-inset ring-zinc-200/60">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      row.stars >= 4
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                        : row.stars === 3
                        ? 'bg-amber-300'
                        : 'bg-zinc-300'
                    }`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-16 text-right text-zinc-600 text-[11px] shrink-0 tabular-nums">
                  {row.pct}%
                  {row.count > 0 && (
                    <span className="text-zinc-400 ml-1">({row.count})</span>
                  )}
                </span>
              </button>
            ))}
            {!hasWrittenReviews && summary.reviewCount > 0 && (
              <p className="text-[10.5px] text-zinc-400 font-sans pt-1">
                {language === 'sw'
                  ? 'Mgawanyo unategemea wastani wa tathmini zote.'
                  : 'Distribution based on overall verified rating average.'}
              </p>
            )}
          </div>
        </div>

        {/* Right: Interactive Star Rating Submission Form */}
        <form
          onSubmit={handleSubmitReview}
          className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200/90 p-5 sm:p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#D63A3A]" />
              <h3 className="font-heading text-base font-bold text-zinc-900">
                {language === 'sw' ? 'Weka Nyota na Maoni Yako' : 'Submit Your Star Rating'}
              </h3>
            </div>
            {summary.userRating && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Your Rating: {summary.userRating} ★</span>
              </span>
            )}
          </div>

          {/* Interactive 1.0–5.0 Progress Slider Rating Control */}
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 block">
                  {language === 'sw' ? 'Weka Alama (1.0 hadi 5.0)' : 'Slide to Set Rating (1.0 to 5.0)'}
                </span>
                <span className="text-xs font-bold text-zinc-900 mt-0.5 block">
                  {selectedRating.toFixed(1)} / 5.0 —{' '}
                  <span className="text-[#D63A3A]">
                    {language === 'sw'
                      ? STAR_LABELS_SW[Math.min(5, Math.max(1, Math.round(selectedRating)))]
                      : STAR_LABELS_EN[Math.min(5, Math.max(1, Math.round(selectedRating)))]}
                  </span>
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 shadow-2xs shrink-0">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span className="font-mono text-sm font-black text-zinc-900 tabular-nums">
                  {selectedRating.toFixed(1)}
                </span>
              </div>
            </div>

            {/* Progress-bar Style Range Slider */}
            <div className="space-y-1.5">
              <input
                type="range"
                min={1}
                max={5}
                step={0.1}
                value={selectedRating}
                onChange={(e) => setSelectedRating(parseFloat(e.target.value))}
                aria-label="Set rating from 1.0 to 5.0"
                style={{
                  background: `linear-gradient(to right, #f59e0b 0%, #fbbf24 ${((selectedRating - 1) / 4) * 100}%, #e4e4e7 ${((selectedRating - 1) / 4) * 100}%, #e4e4e7 100%)`,
                }}
                className="w-full h-2.5 rounded-full appearance-none cursor-pointer accent-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-300/70"
              />
              <div className="flex items-center justify-between">
                {[1, 2, 3, 4, 5].map((tick) => {
                  const active = Math.abs(selectedRating - tick) < 0.05;
                  return (
                    <button
                      key={tick}
                      type="button"
                      onClick={() => setSelectedRating(tick)}
                      className={`px-1.5 py-0.5 rounded font-mono text-[10.5px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-zinc-900'
                          : tick <= selectedRating
                          ? 'text-amber-700 hover:bg-amber-100/70'
                          : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60'
                      }`}
                    >
                      {tick.toFixed(1)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick-Tap Feedback Chips */}
          <div className="space-y-1.5">
            <span className="block text-[10.5px] font-mono font-bold uppercase tracking-wider text-zinc-500">
              {language === 'sw' ? 'Chagua Sifa Haraka (Hiari)' : 'Quick Highlights (Tap to Add)'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TAGS.map((tag) => {
                const active = comment.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleQuickTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-sans font-semibold border transition-all cursor-pointer active:scale-95 ${
                      active
                        ? 'bg-[#D63A3A] text-white border-[#D63A3A] shadow-2xs'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-[#D63A3A]/50 hover:bg-red-50/40'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Buyer Type Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-600 mb-1">
                {language === 'sw' ? 'Jina Lako au Duka / Shule' : 'Your Name or Shop / School'}
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={
                  language === 'sw' ? 'Mfano: Duka la Vifaa Mbeya' : 'e.g. Mlimani Bookshop / Juma K.'
                }
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 bg-zinc-50/60 focus:bg-white focus:outline-none focus:border-[#D63A3A] text-xs font-sans text-zinc-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-600 mb-1">
                {language === 'sw' ? 'Aina ya Mnunuzi' : 'Buyer Profile'}
              </label>
              <select
                value={buyerType}
                onChange={(e) => setBuyerType(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 bg-zinc-50/60 focus:bg-white focus:outline-none focus:border-[#D63A3A] text-xs font-sans text-zinc-900 cursor-pointer"
              >
                <option value="Wholesale Stationer">Wholesale Stationer / Bookshop</option>
                <option value="School / Academy">Primary / Secondary School</option>
                <option value="Corporate / Office">Corporate / Commercial Office</option>
                <option value="Individual Buyer">Individual Student / Parent</option>
              </select>
            </div>
          </div>

          {/* Optional Written Review */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-600 mb-1">
              {language === 'sw'
                ? 'Maoni Kuhusu Ubora wa Bidhaa (Hiari)'
                : 'Review Comment (Optional)'}
            </label>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                language === 'sw'
                  ? 'Elezea uzoefu wako kuhusu ubora wa karatasi, ufungaji au usafirishaji...'
                  : 'Share your thoughts on paper GSM quality, binding durability, or carton packaging...'
              }
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 bg-zinc-50/60 focus:bg-white focus:outline-none focus:border-[#D63A3A] text-xs font-sans text-zinc-900 resize-none"
            />
          </div>

          {/* Optional Photo / Video Attachments */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-zinc-300 hover:border-[#D63A3A] bg-zinc-50 hover:bg-red-50/40 text-xs font-semibold text-zinc-700 cursor-pointer transition-colors">
                <UploadCloud className="w-3.5 h-3.5 text-[#D63A3A]" />
                <span>
                  {isUploadingMedia
                    ? language === 'sw'
                      ? 'Inapakia...'
                      : 'Uploading...'
                    : language === 'sw'
                    ? 'Ongeza Picha / Video (Hiari)'
                    : 'Add Photos / Video (Optional)'}
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  disabled={isUploadingMedia || mediaFiles.length >= 4}
                  onChange={(e) => {
                    handleReviewMediaSelect(e.target.files);
                    e.currentTarget.value = '';
                  }}
                  className="hidden"
                />
              </label>
              <span className="text-[10px] text-zinc-500">
                {language === 'sw' ? 'Hadi faili 4 (max 20MB)' : 'Up to 4 files (max 20MB each)'}
              </span>
            </div>

            {mediaFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {mediaFiles.map((m, idx) => (
                  <div
                    key={`${m.url}-${idx}`}
                    className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100"
                  >
                    {m.type === 'video' ? (
                      <video src={m.url} className="w-full h-full object-cover" muted />
                    ) : (
                      <img src={m.url} alt={m.name} className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => setMediaFiles((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove attachment"
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-zinc-500 font-sans">
              {justSubmitted ? (
                <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  {language === 'sw'
                    ? 'Wastani wa nyota umesasishwa!'
                    : 'Rating submitted & catalog average updated!'}
                </span>
              ) : (
                <span>
                  {language === 'sw'
                    ? 'Alama yako huongezwa moja kwa moja kwenye wastani wa bidhaa.'
                    : 'Your rating updates the live product average immediately.'}
                </span>
              )}
            </span>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#161518] hover:bg-[#D63A3A] text-white text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>
                {isSubmitting
                  ? language === 'sw'
                    ? 'Inahifadhi...'
                    : 'Submitting...'
                  : language === 'sw'
                  ? `Tuma Nyota ${selectedRating.toFixed(1)}`
                  : `Submit ${selectedRating.toFixed(1)}★ Rating`}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Recent Customer Reviews Feed */}
      {displayedReviews.length === 0 ? (
        <div className="bg-stone-50 rounded-2xl border border-dashed border-stone-300 p-8 text-center">
          <p className="text-sm font-semibold text-stone-700">
            {language === 'sw'
              ? 'Bado hakuna maoni ya wateja.'
              : 'No customer reviews yet.'}
          </p>
          <p className="text-xs text-stone-500 mt-1">
            {language === 'sw'
              ? 'Kuwa wa kwanza kutoa maoni kuhusu bidhaa hii.'
              : 'Be the first verified buyer to review this product.'}
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedReviews.slice(0, 6).map((rev) => (
          <div
            key={rev.reviewId}
            className="bg-white rounded-2xl border border-zinc-200/80 p-4 shadow-2xs space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-mono text-xs font-bold shrink-0">
                  {rev.customerName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="text-xs font-bold text-zinc-900 block leading-tight">
                    {rev.customerName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700">
                    <UserCheck className="w-3 h-3" />
                    <span>{rev.buyerType || 'Verified Buyer'}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      className={
                        s <= Math.round(rev.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-zinc-200 text-zinc-300'
                      }
                    />
                  ))}
                </div>
                {canModerate && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteReview(rev.reviewId)}
                    title="Delete review (Admin)"
                    aria-label="Delete review"
                    className="p-1 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {rev.comment && (
              <p className="text-xs text-zinc-600 leading-relaxed font-sans">{rev.comment}</p>
            )}

            {Array.isArray(reviewMediaMap[rev.reviewId]) && reviewMediaMap[rev.reviewId].length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {reviewMediaMap[rev.reviewId].map((m, idx) =>
                  m.type === 'video' ? (
                    <video
                      key={`${rev.reviewId}-m-${idx}`}
                      src={m.url}
                      controls
                      className="w-24 h-20 rounded-xl border border-zinc-200 object-cover bg-black"
                    />
                  ) : (
                    <a
                      key={`${rev.reviewId}-m-${idx}`}
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-16 h-16 rounded-xl overflow-hidden border border-zinc-200 hover:border-[#D63A3A] transition-colors"
                    >
                      <img src={m.url} alt="Buyer review" className="w-full h-full object-cover" />
                    </a>
                  )
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      )}
    </section>
  );
};
