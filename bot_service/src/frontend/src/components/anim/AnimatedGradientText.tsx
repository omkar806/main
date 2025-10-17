import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface AnimatedGradientTextProps extends React.HTMLAttributes<HTMLHeadingElement> {
  from?: string;
  via?: string;
  to?: string;
  shimmer?: boolean;
  as?: keyof JSX.IntrinsicElements;
}

export const AnimatedGradientText: React.FC<AnimatedGradientTextProps> = ({
  children,
  className,
  from = 'from-indigo-400',
  via = 'via-purple-400',
  to = 'to-pink-400',
  shimmer = true,
  as: Tag = 'h1',
  ...rest
}) => {
  return (
    <Tag
      className={clsx('relative inline-block bg-gradient-to-r bg-clip-text text-transparent font-bold', from, via, to, className)}
      {...rest}
    >
      <motion.span
        initial={{ backgroundPositionX: '0%' }}
        animate={{ backgroundPositionX: shimmer ? '200%' : '0%' }}
        transition={{ duration: 6, ease: 'linear', repeat: shimmer ? Infinity : 0 }}
        className="[background-size:200%_100%] bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
      >
        {children}
      </motion.span>
    </Tag>
  );
};
