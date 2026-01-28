export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="section-title mb-4">Our Story</h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
          A passion for pizza that started in a backyard and grew into a neighborhood landmark.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop"
            alt="Our restaurant interior"
            className="rounded-xl shadow-lg w-full"
          />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-pizza-brown mb-4">
            From Backyard Oven to Your Favorite Spot
          </h2>
          <p className="text-gray-600 mb-4">
            Pizza Fire Kitchen was born in 2018 when founder Marco Rossi built a
            wood-fired oven in his Philadelphia backyard. What started as weekend
            gatherings for friends and family quickly became the most sought-after
            invitation in the neighborhood.
          </p>
          <p className="text-gray-600 mb-4">
            By 2020, Marco opened our first brick-and-mortar location, bringing his
            obsession with perfect dough, premium ingredients, and the art of
            wood-fired cooking to the community. Every pizza is hand-stretched,
            topped with care, and baked at 900°F for that perfect leopard-spotted crust.
          </p>
          <p className="text-gray-600">
            Today, we serve hundreds of pizzas daily but every single one gets the same
            love and attention as those first backyard pies.
          </p>
        </div>
      </div>

      <div className="bg-pizza-brown text-white rounded-2xl p-10 md:p-16 mb-20">
        <h2 className="font-display text-3xl font-bold text-center mb-10">What We Stand For</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: '🌿',
              title: 'Fresh & Local',
              desc: 'We source ingredients from local farms whenever possible. Our vegetables are delivered fresh every morning.',
            },
            {
              icon: '🇮🇹',
              title: 'Italian Tradition',
              desc: 'Our dough recipe uses imported Italian 00 flour and a 72-hour cold fermentation process for complex flavor.',
            },
            {
              icon: '🤝',
              title: 'Community First',
              desc: 'We believe in giving back. 1% of every order supports local food banks and youth culinary programs.',
            },
          ].map((item) => (
            <div key={item.title} className="text-center">
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="font-display text-xl font-bold mb-2 text-pizza-gold">{item.title}</h3>
              <p className="text-gray-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Location & Hours */}
      <div className="grid md:grid-cols-2 gap-12">
        <div className="card p-8">
          <h3 className="font-display text-2xl font-bold text-pizza-brown mb-6">Find Us</h3>
          <div className="space-y-4 text-gray-600">
            <div className="flex items-start gap-3">
              <span className="text-xl">📍</span>
              <div>
                <p className="font-semibold text-gray-900">Address</p>
                <p>1234 Fire Lane, Philadelphia, PA 19103</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-xl">📞</span>
              <div>
                <p className="font-semibold text-gray-900">Phone</p>
                <p>(215) 555-FIRE</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-xl">📧</span>
              <div>
                <p className="font-semibold text-gray-900">Email</p>
                <p>hello@pizzafirekitchen.com</p>
              </div>
            </div>
          </div>
        </div>
        <div className="card p-8">
          <h3 className="font-display text-2xl font-bold text-pizza-brown mb-6">Hours</h3>
          <div className="space-y-3 text-gray-600">
            {[
              { day: 'Monday - Thursday', hours: '11:00 AM - 10:00 PM' },
              { day: 'Friday - Saturday', hours: '11:00 AM - 11:00 PM' },
              { day: 'Sunday', hours: '12:00 PM - 9:00 PM' },
            ].map((item) => (
              <div key={item.day} className="flex justify-between py-2 border-b border-gray-100">
                <span className="font-medium text-gray-900">{item.day}</span>
                <span>{item.hours}</span>
              </div>
            ))}
            <p className="text-sm text-pizza-red font-medium pt-2">
              * Kitchen closes 30 minutes before closing time
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
