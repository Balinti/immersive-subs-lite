import Link from 'next/link';
import { Header } from '@/components/Header';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Learn Languages Through Immersive Subtitles
            </h1>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Watch short clips, save phrases you want to learn, and review them with spaced repetition. No signup required to start.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/try"
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-blue-600/25"
              >
                Try it now
              </Link>
              <Link
                href="/auth?mode=signup"
                className="px-8 py-4 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-lg font-semibold transition-colors"
              >
                Create Free Account
              </Link>
            </div>

            <p className="text-sm text-gray-500 mt-4">
              No signup required • Works in your browser • Free to try
            </p>
          </div>
        </section>

        {/* How it Works */}
        <section className="py-16 px-4 bg-gray-900/50">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">📺</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Watch</h3>
                <p className="text-gray-400">
                  Watch short clips with interactive subtitles in your target language.
                </p>
              </div>

              <div className="text-center p-6">
                <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">💾</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Save</h3>
                <p className="text-gray-400">
                  Tap any subtitle to save it to your personal phrase library.
                </p>
              </div>

              <div className="text-center p-6">
                <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🧠</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Review</h3>
                <p className="text-gray-400">
                  Practice with spaced repetition to make phrases stick in your memory.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Features</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-gray-800 rounded-xl">
                <h3 className="text-lg font-semibold mb-2">Progressive Subtitle Modes</h3>
                <p className="text-gray-400">
                  Start with target language only, then reveal translations on tap, or show both languages together.
                </p>
              </div>

              <div className="p-6 bg-gray-800 rounded-xl">
                <h3 className="text-lg font-semibold mb-2">Jump to Moment</h3>
                <p className="text-gray-400">
                  During review, jump back to the exact moment in the video where you heard the phrase.
                </p>
              </div>

              <div className="p-6 bg-gray-800 rounded-xl">
                <h3 className="text-lg font-semibold mb-2">Works Offline</h3>
                <p className="text-gray-400">
                  Your saved phrases are stored locally. Create an account to sync across devices.
                </p>
              </div>

              <div className="p-6 bg-gray-800 rounded-xl">
                <h3 className="text-lg font-semibold mb-2">For Creators</h3>
                <p className="text-gray-400">
                  Create and share your own clips with timed subtitles for others to learn from.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 bg-gradient-to-b from-transparent to-blue-900/20">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Start Learning?</h2>
            <p className="text-gray-400 mb-8">
              Jump right in with our demo lesson. No signup, no downloads, just learning.
            </p>
            <Link
              href="/try"
              className="inline-block px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-blue-600/25"
            >
              Try it now
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-800">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            Immersive Subs Lite
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/creator" className="hover:text-white transition-colors">
              For Creators
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
