import ClipLoader from 'react-spinners/ClipLoader';

const Loader = () => {
  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 w-full h-screen z-50 overflow-hidden bg-black opacity-30 flex flex-col items-center justify-center">
      <ClipLoader color="#006CBA" size={50} />
    </div>
  );
};

export default Loader;
