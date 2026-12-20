import {
  Code2,
  Layers,
  Monitor,
  Smartphone,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import type { ServiceItem } from '@/data/services';

interface ServiceIconProps {
  iconKey: ServiceItem['iconKey'];
  className?: string;
}

export default function ServiceIcon({
  iconKey,
  className = 'h-5 w-5 text-[#F5B942]',
}: ServiceIconProps) {
  const props = {
    className,
    strokeWidth: 1.5,
    'aria-hidden': true as const,
  };
  switch (iconKey) {
    case 'monitor':
      return <Monitor {...props} />;
    case 'code':
      return <Code2 {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'shopping-bag':
      return <ShoppingBag {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'smartphone':
      return <Smartphone {...props} />;
  }
}
