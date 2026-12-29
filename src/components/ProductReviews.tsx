import { BadgeCheck, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Product, ProductReview } from '../types';

type ReviewFilter = 'all' | '1' | '2' | '3' | '4' | '5';
type ReviewSort = 'latest' | 'highest' | 'lowest';
type HelpfulVote = 'up' | 'down';

function getRatingBreakdown(product: Product): number[] | null {
  const counts = [0, 0, 0, 0, 0, 0];
  const existingReviews = product.reviews ?? [];

  if (
    existingReviews.length > 0 &&
    existingReviews.length === (product.reviewsCount ?? existingReviews.length)
  ) {
    existingReviews.forEach((review) => {
      const stars = Math.max(1, Math.min(5, Math.round(review.rating)));
      counts[stars] += 1;
    });
    return counts;
  }

  return null;
}

function maskedAuthor(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return `${parts[0]?.[0] ?? 'C'}***`;
  return `${parts[0][0]}***${parts[parts.length - 1].slice(-1)}`;
}

function ReviewStars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5 text-[#f6c445]" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={18}
          fill={star <= rating ? 'currentColor' : '#777'}
          stroke="none"
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function ProductReviews({ product }: { product: Product }) {
  const seededReviews = product.reviews ?? [];
  const [submittedReviews, setSubmittedReviews] = useState<ProductReview[]>([]);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [draftAuthor, setDraftAuthor] = useState('');
  const [draftText, setDraftText] = useState('');
  const [draftRating, setDraftRating] = useState(5);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [sort, setSort] = useState<ReviewSort>('latest');
  const [votes, setVotes] = useState<Record<string, HelpfulVote | undefined>>({});

  const allReviews = [...seededReviews, ...submittedReviews];
  const baseCount = product.reviewsCount ?? seededReviews.length;
  const baseRating =
    product.rating ??
    (seededReviews.length > 0
      ? seededReviews.reduce((sum, review) => sum + review.rating, 0) / seededReviews.length
      : 0);
  const ratingCount = baseCount + submittedReviews.length;
  const ratingSum =
    baseRating * baseCount +
    submittedReviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = ratingCount > 0 ? ratingSum / ratingCount : 0;
  const ratingBreakdown = getRatingBreakdown(product);
  if (ratingBreakdown) {
    submittedReviews.forEach((review) => {
      ratingBreakdown[Math.max(1, Math.min(5, Math.round(review.rating)))] += 1;
    });
  }
  const highestCount = ratingBreakdown ? Math.max(1, ...ratingBreakdown.slice(1)) : 0;

  const visibleReviews = allReviews
    .filter((review) => filter === 'all' || review.rating === Number(filter))
    .sort((a, b) => {
      if (sort === 'highest') return b.rating - a.rating;
      if (sort === 'lowest') return a.rating - b.rating;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  const submitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const author = draftAuthor.trim();
    const text = draftText.trim();
    if (!author || !text) return;

    setSubmittedReviews((current) => [
      ...current,
      {
        id: `customer-review-${Date.now()}`,
        author: maskedAuthor(author),
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        rating: draftRating,
        text,
        helpful: 0,
      },
    ]);
    setDraftAuthor('');
    setDraftText('');
    setDraftRating(5);
    setReviewFormOpen(false);
  };

  const toggleVote = (reviewId: string, vote: HelpfulVote) => {
    setVotes((current) => ({
      ...current,
      [reviewId]: current[reviewId] === vote ? undefined : vote,
    }));
  };

  return (
    <section className="p-4 sm:p-6">
      <h2 className="mb-5 text-[24px] font-semibold text-[#292929]">Customer Reviews</h2>

      <div className="grid gap-6 border-b border-[#e1e1e1] pb-6 md:grid-cols-[minmax(280px,420px)_1fr] md:items-center">
        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="text-[38px] font-semibold leading-none text-[#292929]">
              {averageRating.toFixed(1)}
            </span>
            <ReviewStars rating={averageRating} />
            <span className="text-[14px] text-[#777]">
              {ratingCount} {ratingCount === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          {ratingBreakdown ? (
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((stars) => (
                <div key={stars} className="grid grid-cols-[36px_minmax(0,1fr)_26px] items-center gap-3">
                  <span className="flex items-center gap-1 text-[14px] text-[#555]">
                    {stars}
                    <Star size={15} fill="#f6c445" stroke="none" aria-hidden="true" />
                  </span>
                  <div className="h-[9px] overflow-hidden rounded-full bg-[#737373]">
                    <div
                      className="h-full rounded-full bg-[#f6c445]"
                      style={{ width: `${(ratingBreakdown[stars] / highestCount) * 100}%` }}
                    />
                  </div>
                  <span className="text-right text-[13px] text-[#555]">
                    {ratingBreakdown[stars]}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-[#777]">Rating distribution is not available yet.</p>
          )}
        </div>

        <div className="flex md:justify-center">
          <button
            type="button"
            onClick={() => setReviewFormOpen((open) => !open)}
            className="rounded-md bg-[#5b875d] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#4c7650]"
          >
            {reviewFormOpen ? 'Cancel review' : 'Write a review'}
          </button>
        </div>
      </div>

      {reviewFormOpen && (
        <form
          onSubmit={submitReview}
          className="my-5 grid gap-3 rounded-lg border border-[#ddd] bg-[#fafafa] p-4 sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1 text-[13px] font-medium text-[#444]">
            Your name
            <input
              value={draftAuthor}
              onChange={(event) => setDraftAuthor(event.target.value)}
              required
              maxLength={80}
              className="h-10 rounded border border-[#ccc] bg-white px-3"
            />
          </label>
          <label className="flex flex-col gap-1 text-[13px] font-medium text-[#444]">
            Your rating
            <select
              value={draftRating}
              onChange={(event) => setDraftRating(Number(event.target.value))}
              className="h-10 rounded border border-[#ccc] bg-white px-3"
            >
              {[5, 4, 3, 2, 1].map((stars) => (
                <option key={stars} value={stars}>
                  {stars} stars
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[13px] font-medium text-[#444] sm:col-span-2">
            Your review
            <textarea
              value={draftText}
              onChange={(event) => setDraftText(event.target.value)}
              required
              maxLength={1200}
              rows={4}
              className="rounded border border-[#ccc] bg-white p-3"
            />
          </label>
          <button
            type="submit"
            className="rounded-md bg-[#334470] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b243b] sm:col-span-2 sm:justify-self-start"
          >
            Submit review
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <span className="text-[14px] text-[#777]">
          Showing {visibleReviews.length > 0 ? 1 : 0} - {visibleReviews.length} of {allReviews.length} written reviews
        </span>
        <div className="flex gap-3">
          <label className="sr-only" htmlFor="review-filter">Filter reviews by rating</label>
          <select
            id="review-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value as ReviewFilter)}
            className="h-10 min-w-[145px] rounded border border-[#ddd] bg-white px-3 text-[14px] text-[#444]"
          >
            <option value="all">All ({allReviews.length})</option>
            {[5, 4, 3, 2, 1].map((stars) => (
              <option key={stars} value={stars}>
                {stars} stars ({allReviews.filter((review) => review.rating === stars).length})
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="review-sort">Sort reviews</label>
          <select
            id="review-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as ReviewSort)}
            className="h-10 min-w-[145px] rounded border border-[#ddd] bg-white px-3 text-[14px] text-[#444]"
          >
            <option value="latest">Latest</option>
            <option value="highest">Highest rating</option>
            <option value="lowest">Lowest rating</option>
          </select>
        </div>
      </div>

      {visibleReviews.length > 0 ? (
        <div className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
          {visibleReviews.map((review) => {
            const vote = votes[review.id];
            const helpfulUp = (review.helpful ?? 0) + (vote === 'up' ? 1 : 0);
            const helpfulDown = vote === 'down' ? 1 : 0;

            return (
              <article
                key={review.id}
                className="flex min-h-[275px] w-[min(360px,85vw)] shrink-0 snap-start flex-col rounded-[20px] border border-[#dedede] bg-white p-5"
              >
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#333]">
                  <span>{review.author}</span>
                  <span className="inline-flex h-[12px] w-[17px] flex-col overflow-hidden" aria-label="India">
                    <span className="h-1/3 bg-[#ff9933]" />
                    <span className="relative h-1/3 bg-white">
                      <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#334470]" />
                    </span>
                    <span className="h-1/3 bg-[#138808]" />
                  </span>
                  <BadgeCheck size={17} fill="#555" className="text-white" aria-label="Verified customer" />
                </div>
                <time className="mt-1 text-[13px] text-[#777]">{review.date}</time>
                <div className="mt-3">
                  <ReviewStars rating={review.rating} />
                </div>
                <p className="mt-3 line-clamp-5 text-[14px] leading-5 text-[#444]">{review.text}</p>
                <div className="mt-auto flex items-center justify-end gap-3 pt-4 text-[13px] text-[#777]">
                  <span>Is this helpful?</span>
                  <button
                    type="button"
                    aria-label="Helpful"
                    aria-pressed={vote === 'up'}
                    onClick={() => toggleVote(review.id, 'up')}
                    className="inline-flex items-center gap-1 text-[#333] hover:text-[#334470]"
                  >
                    <ThumbsUp size={17} aria-hidden="true" />
                    {helpfulUp}
                  </button>
                  <button
                    type="button"
                    aria-label="Not helpful"
                    aria-pressed={vote === 'down'}
                    onClick={() => toggleVote(review.id, 'down')}
                    className="inline-flex items-center gap-1 text-[#333] hover:text-[#334470]"
                  >
                    <ThumbsDown size={17} aria-hidden="true" />
                    {helpfulDown}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-lg bg-[#f7f7f7] p-5 text-sm text-[#666]">
          Written reviews are not available yet. Be the first to share your experience.
        </p>
      )}
    </section>
  );
}
