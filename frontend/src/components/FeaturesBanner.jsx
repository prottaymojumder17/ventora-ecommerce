import { Truck, RotateCcw, ShieldCheck, Tag } from 'lucide-react';

export default function FeaturesBanner() {
  const features = [
    {
      icon: <Truck size={24} />,
      title: 'Free Shipping',
      desc: 'On orders over ৳3000'
    },
    {
      icon: <RotateCcw size={24} />,
      title: 'Easy Returns',
      desc: '30 days return policy'
    },
    {
      icon: <ShieldCheck size={24} />,
      title: 'Secure Payments',
      desc: '100% secure checkout'
    },
    {
      icon: <Tag size={24} />,
      title: 'Exclusive Offers',
      desc: 'Save more with our deals'
    }
  ];

  return (
    <section className="container-custom mt-12 mb-20">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-surface p-6 rounded-xl border border-muted shadow-sm">
        {features.map((feature, idx) => (
          <div key={idx} className="flex items-center space-x-4">
            <div className="text-accent">{feature.icon}</div>
            <div>
              <h4 className="text-sm font-semibold text-primary">
                {feature.title}
              </h4>
              <p className="text-xs text-gray-500">{feature.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
