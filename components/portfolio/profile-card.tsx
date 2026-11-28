import { Instagram, Github, Linkedin, Mail } from "lucide-react"

export function ProfileCard() {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 flex flex-col gap-4">
      {/* Avatar + Name */}
      <div className="flex items-center gap-3">
        <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-neutral-200 flex-shrink-0 bg-neutral-200">
          <div className="w-full h-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
            Y
          </div>
        </div>
        <div>
          <p className="font-semibold text-neutral-900 text-sm leading-tight">Your Name</p>
          <p className="text-neutral-500 text-xs">Photographer &amp; Creative</p>
        </div>
      </div>

      {/* Bio */}
      <p className="text-neutral-600 text-sm leading-relaxed">
        I am a visual creator dedicated to capturing authentic moments and telling stories through photography, design, and creative imagery — wherever my journey takes me.
      </p>

      {/* Social buttons */}
      <div className="flex flex-col gap-2">
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors group"
        >
          <div className="flex items-center gap-2.5">
            <Instagram size={15} className="text-neutral-500" />
            <span className="text-sm text-neutral-700 font-medium">Instagram</span>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-300 group-hover:text-neutral-500 transition-colors">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </a>

        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors group"
        >
          <div className="flex items-center gap-2.5">
            <Github size={15} className="text-neutral-500" />
            <span className="text-sm text-neutral-700 font-medium">GitHub</span>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-300 group-hover:text-neutral-500 transition-colors">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </a>

        <a
          href="https://linkedin.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors group"
        >
          <div className="flex items-center gap-2.5">
            <Linkedin size={15} className="text-neutral-500" />
            <span className="text-sm text-neutral-700 font-medium">LinkedIn</span>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-300 group-hover:text-neutral-500 transition-colors">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </a>
      </div>

      {/* Contact button */}
      <a
        href="mailto:hello@example.com"
        className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-700 transition-colors"
      >
        <Mail size={15} />
        Contact me
      </a>
    </div>
  )
}
