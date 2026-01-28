import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-pizza-brown text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pizza-darkRed/90 to-pizza-brown/95" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-36 flex flex-col items-center text-center">
          <h1 className="font-display text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            Pizza Fire<br />
            <span className="text-pizza-gold">Kitchen</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 max-w-2xl mb-8">
            Handcrafted artisan pizzas, baked in our wood-fired oven.
            Fresh ingredients, bold flavors, unforgettable taste.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/menu" className="btn-primary text-lg px-8 py-3">
              View Our Menu
            </Link>
            <Link to="/signup" className="btn-secondary !text-white !border-white hover:!bg-white/10 text-lg px-8 py-3">
              Join &amp; Earn Rewards
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-pizza-gold">15+</div>
              <div className="text-sm text-gray-300">Signature Pizzas</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-pizza-gold">100%</div>
              <div className="text-sm text-gray-300">Fresh Ingredients</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-pizza-gold">4.9★</div>
              <div className="text-sm text-gray-300">Customer Rating</div>
            </div>
          </div>
        </div>
        {/* Decorative pizza slice shape */}
        <div className="absolute -bottom-1 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 0C1200 60 720 80 0 20L0 80Z" fill="#FFF8E7" />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="section-title text-center mb-12">Why Pizza Fire Kitchen?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: '🔥',
              title: 'Wood-Fired Perfection',
              desc: 'Our custom-built wood-fired oven reaches 900°F, creating the perfect char and smoky flavor in every pizza.',
            },
            {
              icon: '🧀',
              title: 'Premium Ingredients',
              desc: 'Imported Italian flour, San Marzano tomatoes, fresh mozzarella, and locally sourced seasonal toppings.',
            },
            {
              icon: '⭐',
              title: 'Loyalty Rewards',
              desc: 'Earn 1 point per dollar spent. Collect 100 points and get $10 off your next order. Plus 50 bonus points on your first order!',
            },
          ].map((feat) => (
            <div key={feat.title} className="card p-8 text-center">
              <div className="text-5xl mb-4">{feat.icon}</div>
              <h3 className="font-display text-xl font-bold mb-3">{feat.title}</h3>
              <p className="text-gray-600">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Picks */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-title text-center mb-4">Popular Picks</h2>
          <p className="text-center text-gray-600 mb-12">Our most loved creations, handcrafted daily</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'The Margherita',
                desc: 'San Marzano tomato sauce, fresh mozzarella, basil, extra virgin olive oil',
                price: '$14.99',
                img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
              },
              {
                name: 'Truffle Mushroom',
                desc: 'Truffle cream, wild mushroom medley, fontina, fresh thyme, arugula',
                price: '$18.99',
                img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
              },
              {
                name: 'Spicy Diavola',
                desc: 'Spicy salami, Calabrian chili, roasted peppers, smoked mozzarella',
                price: '$16.99',
                img: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=300&fit=crop',
              },
            ].map((pizza) => (
              <div key={pizza.name} className="card overflow-hidden group">
                <div className="h-48 overflow-hidden">
                  <img
                    src={pizza.img}
                    alt={pizza.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-display text-lg font-bold">{pizza.name}</h3>
                    <span className="text-pizza-red font-bold">{pizza.price}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{pizza.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/menu" className="btn-primary">
              See Full Menu
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-pizza-red text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Ready to Order?
          </h2>
          <p className="text-lg text-red-100 mb-8">
            Sign up for a free account and earn 50 bonus loyalty points on your first order.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/menu" className="bg-white text-pizza-red font-semibold py-3 px-8 rounded-lg hover:bg-gray-100 transition-colors">
              Order Now
            </Link>
            <Link to="/signup" className="border-2 border-white text-white font-semibold py-3 px-8 rounded-lg hover:bg-white/10 transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
