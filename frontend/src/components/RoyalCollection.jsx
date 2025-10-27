// src/components/RoyalCollection.jsx
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

const royals = [
  {
    id: 1,
    image: "/assets/products/saree7.jpeg",
    link: "#",
  },
  {
    id: 2,
    image: "/assets/royal2.png",
    link: "#",
  },
  {
    id: 3,
    image: "/assets/royal3.png",
    link: "#",
  },
  {
    id: 4,
    image: "/assets/royal4.png",
    link: "#",
  },
];

export default function RoyalCollection() {
  return (
    <section
      className="bg-black py-20 px-14"
      style={{
        backgroundImage: "url('/assets/royal-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="max-w-7xl mx-auto text-center mb-10">
        <h2 className="text-4xl font-serif text-yellow-300 tracking-wider mb-2">Exclusive Collections</h2>
        <div className="mt-4 w-100 h-1 bg-yellow-400 mx-auto rounded"></div>
        <p className="text-xl mt-4 font-serif italic text-yellow-100">Royale</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-0 justify-items-center">
        {royals.map((item) => (
          <motion.a
            key={item.id}
            href={item.link}
            // whileHover={{ scale: 1.03 }}
            className="rounded-3xl overflow-hidden shadow-lg bg-white/5 backdrop-blur-md border border-gray-800 w-full max-w-[270px] group relative transition-all duration-500"
          >
            <div className="overflow-hidden rounded-3xl">
              <img
                src={item.image}
                alt="Royal Saree"
                className="w-full h-[380px] object-cover rounded-3xl transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
              />
            </div>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[85%]">
              <button className="w-full py-2 rounded-full bg-gradient-to-r from-yellow-300 via-yellow-500 to-yellow-300 text-black font-medium shadow hover:shadow-lg transition-all duration-300">
                Shop Now
              </button>
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  );
}
