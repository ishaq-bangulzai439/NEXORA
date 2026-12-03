
import "./Testimonials.css";

function Testimonials() {
  const reviews = [
    {
      name: "Alex Morgan",
      role: "Startup Founder",
      avatar: "A",
      rating: 5,
      review:
        "NEXORA has completely changed how we manage our daily operations. Everything feels organized, connected and incredibly simple.",
      tag: "Productivity",
    },
    {
      name: "Sophia Williams",
      role: "Creative Director",
      avatar: "S",
      rating: 5,
      review:
        "The AI tools and beautiful workspace save our team hours every week. It's exactly the kind of platform we needed.",
      tag: "AI Experience",
    },
    {
      name: "Daniel Carter",
      role: "Business Consultant",
      avatar: "D",
      rating: 5,
      review:
        "From project tracking to analytics, NEXORA brings everything together. The experience feels premium from day one.",
      tag: "Business Growth",
    },
  ];

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="testimonials-heading">
        <span className="testimonials-eyebrow">
          ✦ TRUSTED EXPERIENCES
        </span>

        <h2>
          Built for ambition.
          <span> Loved for simplicity.</span>
        </h2>

        <p>
          A better way to work, create and grow.
          Here's what the NEXORA experience is designed to deliver.
        </p>
      </div>

      <div className="testimonials-grid">
        {reviews.map((review, index) => (
          <article
            className="testimonial-card"
            key={review.name}
            style={{ animationDelay: `${index * 0.15}s` }}
          >
            <div className="testimonial-card-top">
              <span className="testimonial-quote">“</span>

              <span className="testimonial-tag">
                {review.tag}
              </span>
            </div>

            <div className="testimonial-stars">
              {"★".repeat(review.rating)}
            </div>

            <p className="testimonial-review">
              {review.review}
            </p>

            <div className="testimonial-divider"></div>

            <div className="testimonial-author">
              <div className={`testimonial-avatar avatar-${index + 1}`}>
                {review.avatar}
              </div>

              <div>
                <h3>{review.name}</h3>
                <span>{review.role}</span>
              </div>

              <div className="testimonial-verified">
                ✦
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="testimonials-bottom">
        <span>✦</span>
        Designed to make every workday smarter.
      </div>
    </section>
  );
}

export default Testimonials;