import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center relative overflow-hidden p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10 glass-card p-4">
        <SignIn
          routing="hash"
          forceRedirectUrl="/dashboard"
          appearance={{
            elements: {
              rootBox: "w-full mx-auto",
              card: "bg-transparent shadow-none w-full border-none",
              headerTitle: "text-white text-2xl font-bold",
              headerSubtitle: "text-gray-400",
              socialButtonsBlockButton: "bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors",
              socialButtonsBlockButtonText: "text-white font-medium",
              dividerLine: "bg-white/10",
              dividerText: "text-gray-500",
              formFieldLabel: "text-gray-400",
              formFieldInput: "bg-white/5 border border-white/10 text-white focus:border-indigo-500 transition-colors",
              formButtonPrimary: "bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-lg shadow-indigo-500/25",
              footerActionText: "text-gray-400",
              footerActionLink: "text-indigo-400 hover:text-indigo-300",
            }
          }}
        />
      </div>
    </div>
  );
}
