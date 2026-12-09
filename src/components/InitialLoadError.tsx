interface InitialLoadErrorProps {
  message: string;
  onRetry: () => void;
}

const InitialLoadError = ({ message, onRetry }: InitialLoadErrorProps) => (
  <main className="flex min-h-screen items-center justify-center bg-[rgba(250,246,240,1)] px-6">
    <div role="alert" className="max-w-sm text-center">
      <p className="text-base font-semibold text-gray-800">{message}</p>
      <button type="button" onClick={onRetry} className="mt-4 rounded-full bg-gray-800 px-5 py-2 text-sm font-semibold text-white hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-800">
        Try again
      </button>
    </div>
  </main>
);

export default InitialLoadError;
