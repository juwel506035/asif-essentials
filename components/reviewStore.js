let reviewsPromise;

export function loadReviews() {
  if (!reviewsPromise) {
    reviewsPromise = fetch("/api/reviews")
      .then((response) => response.ok ? response.json() : [])
      .then((reviews) => Array.isArray(reviews) ? reviews : [])
      .catch(() => {
        reviewsPromise = null;
        return [];
      });
  }
  return reviewsPromise;
}
