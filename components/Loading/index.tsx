import { LoaderCircle } from '@keyline-icons/react';
const Loading = () => {
  return (
    <div role="status" className="flex justify-center items-center h-80">
      <LoaderCircle
        aria-hidden="true"
        size={32}
        className="mr-2 text-blue-600 motion-safe:animate-spin"
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Loading;
