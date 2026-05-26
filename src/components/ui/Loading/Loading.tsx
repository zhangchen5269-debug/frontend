import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface LoadingProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'pulse';
  color?: 'primary' | 'secondary' | 'white';
  text?: string;
  fullScreen?: boolean;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

const colorClasses = {
  primary: 'text-blue-600',
  secondary: 'text-gray-600',
  white: 'text-white',
};

const SpinnerVariant = ({ size, color, className }: { size: string; color: string; className?: string }) => (
  <svg
    className={cn('animate-spin', size, color, className)}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const DotsVariant = ({ size, color, className }: { size: string; color: string; className?: string }) => (
  <div className={cn('flex items-center gap-1', className)}>
    <span
      className={cn(
        'animate-bounce rounded-full bg-current',
        size === 'sm' ? 'w-1.5 h-1.5' :
        size === 'md' ? 'w-2.5 h-2.5' :
        size === 'lg' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5',
        color
      )}
      style={{ animationDelay: '0ms' }}
    />
    <span
      className={cn(
        'animate-bounce rounded-full bg-current',
        size === 'sm' ? 'w-1.5 h-1.5' :
        size === 'md' ? 'w-2.5 h-2.5' :
        size === 'lg' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5',
        color
      )}
      style={{ animationDelay: '150ms' }}
    />
    <span
      className={cn(
        'animate-bounce rounded-full bg-current',
        size === 'sm' ? 'w-1.5 h-1.5' :
        size === 'md' ? 'w-2.5 h-2.5' :
        size === 'lg' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5',
        color
      )}
      style={{ animationDelay: '300ms' }}
    />
  </div>
);

const PulseVariant = ({ size, color, className }: { size: string; color: string; className?: string }) => (
  <div className={cn('relative', className)}>
    <span
      className={cn(
        'inline-flex rounded-full bg-current opacity-75 animate-ping',
        size
      )}
    />
    <span
      className={cn(
        'inline-flex absolute top-0 left-0 rounded-full bg-current',
        size
      )}
    />
  </div>
);

export const Loading = forwardRef<HTMLDivElement, LoadingProps>(
  ({
    size = 'md',
    variant = 'spinner',
    color = 'primary',
    text,
    fullScreen = false,
    className,
    ...props
  }, ref) => {
    const sizeClass = sizeClasses[size];
    const colorClass = colorClasses[color];

    const renderVariant = () => {
      switch (variant) {
        case 'dots':
          return <DotsVariant size={sizeClass} color={colorClass} />;
        case 'pulse':
          return <PulseVariant size={sizeClass} color={colorClass} />;
        case 'spinner':
        default:
          return <SpinnerVariant size={sizeClass} color={colorClass} />;
      }
    };

    const content = (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center',
          fullScreen && 'min-h-screen',
          className
        )}
        {...props}
      >
        {renderVariant()}
        {text && (
          <p
            className={cn(
              'mt-4 text-sm font-medium',
              color === 'white' ? 'text-white' : 'text-gray-600'
            )}
          >
            {text}
          </p>
        )}
      </div>
    );

    if (fullScreen) {
      return (
        <div className="fixed inset-0 bg-white dark:bg-gray-900 z-50">
          {content}
        </div>
      );
    }

    return content;
  }
);

Loading.displayName = 'Loading';

// 页面加载组件
export const PageLoading = ({ text = '加载中...' }: { text?: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
    <Loading size="lg" text={text} />
  </div>
);

// 按钮加载组件
export const ButtonLoading = ({ className }: { className?: string }) => (
  <Loading size="sm" color="white" className={className} />
);
