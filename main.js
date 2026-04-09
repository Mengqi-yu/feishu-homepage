const setYear = () => {
  const list = document.querySelectorAll(".year")
  if (!list.length) return
  const val = String(new Date().getFullYear())
  list.forEach((el) => (el.textContent = val))
}

const bindPress = () => {
  const pressables = document.querySelectorAll("[data-press]")
  pressables.forEach((node) => {
    const onDown = () => node.setAttribute("data-pressed", "true")
    const onUp = () => node.removeAttribute("data-pressed")
    node.addEventListener("pointerdown", onDown)
    node.addEventListener("pointerup", onUp)
    node.addEventListener("pointercancel", onUp)
    node.addEventListener("pointerleave", onUp)
  })
}

const initRouter = () => {
  const views = Array.from(document.querySelectorAll("[data-view]"))
  if (!views.length) return

  const allowed = new Set(views.map((v) => v.getAttribute("data-view")).filter(Boolean))
  const titles = {
    home: "我的个人主页",
    hub: "我的模块",
    experience: "个人工作经历",
    hobbies: "爱好",
    milestones: "里程碑",
  }

  const normalize = (raw) => {
    const r = String(raw || "").replace(/^#/, "").trim()
    if (!r) return "home"
    if (allowed.has(r)) return r
    return "home"
  }

  const setBodyTheme = (route) => {
    if (route === "home") {
      document.body.classList.add("home")
      return
    }
    document.body.classList.remove("home")
  }

  const apply = (route, opts = {}) => {
    views.forEach((v) => {
      const name = v.getAttribute("data-view")
      v.classList.toggle("is-active", name === route)
    })
    setBodyTheme(route)
    document.title = titles[route] || titles.home
    if (!opts.keepScroll) window.scrollTo(0, 0)
  }

  const navigate = (route, opts = {}) => {
    const next = normalize(route)
    if (opts.replace) {
      window.location.replace(`#${next}`)
    } else {
      window.location.hash = `#${next}`
    }
  }

  const onHash = () => {
    const route = normalize(window.location.hash)
    apply(route)
  }

  window.__navigate = navigate

  const initial = normalize(window.location.hash)
  if (initial !== "home") {
    try {
      window.location.replace("#home")
    } catch (_) {
      window.location.hash = "#home"
    }
    apply("home")
  } else {
    apply("home")
  }

  document.addEventListener("click", (e) => {
    const a = e.target?.closest?.("[data-route]")
    if (a) {
      e.preventDefault()
      const r = a.getAttribute("data-route")
      navigate(r)
      return
    }

    const s = e.target?.closest?.("[data-scroll]")
    if (s) {
      e.preventDefault()
      const id = s.getAttribute("data-scroll")
      if (normalize(window.location.hash) !== "hub") {
        navigate("hub", { replace: false })
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
        }, 60)
        return
      }
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  })

  window.addEventListener("hashchange", onHash)
}

const initAutoplayMusic = () => {
  const audio = document.getElementById("bgm")
  if (!audio) return
  const primary = audio.getAttribute("data-src")
  const original = audio.getAttribute("src") || ""
  const muteKey = `bgm_v1:${original || "default"}:m`
  const keyBase = `bgm_v1:${original || "default"}`
  const timeKey = `${keyBase}:t`
  const playingKey = `${keyBase}:p`
  let resumeAt = null
  try {
    const t = Number(localStorage.getItem(timeKey))
    if (Number.isFinite(t) && t > 0) resumeAt = t
  } catch (_) {}

  const applyResume = () => {
    if (!Number.isFinite(resumeAt) || resumeAt === null) return
    try {
      const dur = Number.isFinite(audio.duration) ? audio.duration : null
      const safe = dur && dur > 1 ? Math.min(Math.max(0, resumeAt), dur - 0.25) : Math.max(0, resumeAt)
      audio.currentTime = safe
      resumeAt = null
    } catch (_) {}
  }

  const save = () => {
    try {
      localStorage.setItem(timeKey, String(audio.currentTime || 0))
      localStorage.setItem(playingKey, audio.paused ? "0" : "1")
    } catch (_) {}
  }

  const tryPlay = async () => {
    applyResume()
    try {
      await audio.play()
    } catch (_) {}
  }

  try {
    const muted = localStorage.getItem(muteKey) === "1"
    if (muted) {
      audio.muted = true
      audio.pause()
    }
  } catch (_) {}

  if (resumeAt !== null) {
    if (audio.readyState >= 1) applyResume()
    audio.addEventListener("loadedmetadata", applyResume, { once: true })
  }

  tryPlay()
  window.setTimeout(() => {
    if (!audio.paused) return
    const el = document.createElement("div")
    el.className = "toast is-show"
    el.textContent = "如未听到音乐，轻触屏幕即可开启"
    document.body.appendChild(el)
    const hide = () => {
      el.classList.remove("is-show")
      window.setTimeout(() => el.remove(), 240)
    }
    audio.addEventListener(
      "play",
      () => {
        hide()
      },
      { once: true }
    )
    window.addEventListener(
      "pointerdown",
      () => {
        if (!audio.paused) return
        tryPlay()
      },
      { once: true }
    )
  }, 900)
  if (primary) {
    audio.addEventListener(
      "error",
      () => {
        if (audio.src === primary) {
          audio.src = original
          audio.load()
          tryPlay()
          return
        }
        audio.src = primary
        audio.load()
        tryPlay()
      },
      { once: false }
    )
  }

  audio.addEventListener("play", save)
  audio.addEventListener("pause", save)

  window.setInterval(() => {
    if (audio.paused) return
    save()
  }, 900)

  window.addEventListener("pagehide", save)

  window.addEventListener(
    "pointerdown",
    () => {
      if (audio.paused) tryPlay()
    },
    { once: true }
  )
}

const initMusicToggle = () => {
  const audio = document.getElementById("bgm")
  const btn = document.querySelector("[data-music-toggle]")
  if (!audio || !btn) return

  const original = audio.getAttribute("src") || ""
  const muteKey = `bgm_v1:${original || "default"}:m`

  const setState = (on) => {
    btn.classList.toggle("is-off", !on)
    btn.textContent = on ? "🔊" : "🔇"
    btn.setAttribute("aria-label", on ? "关闭音乐" : "开启音乐")
  }

  let initialMuted = false
  try {
    initialMuted = localStorage.getItem(muteKey) === "1"
  } catch (_) {}
  setState(!initialMuted)

  btn.addEventListener("click", (e) => {
    e.preventDefault()
    e.stopPropagation()
    const isOn = !audio.muted && !audio.paused
    if (isOn) {
      audio.muted = true
      audio.pause()
      try {
        localStorage.setItem(muteKey, "1")
      } catch (_) {}
      setState(false)
      return
    }
    audio.muted = false
    audio.play().catch(() => {})
    try {
      localStorage.setItem(muteKey, "0")
    } catch (_) {}
    setState(true)
  })

  audio.addEventListener("play", () => setState(true))
  audio.addEventListener("pause", () => setState(false))
}

const initHomeTap = () => {
  const navigate = () => window.__navigate?.("hub")

  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("home")) return
    const toggle = e.target?.closest?.("[data-music-toggle]")
    if (toggle) return
    const modal = document.getElementById("photoModal")
    if (modal?.classList.contains("is-open")) return
    const photo = document.getElementById("profilePhoto")
    if (photo && photo.contains(e.target)) return
    const closeBtn = e.target?.closest?.("[data-close]")
    if (closeBtn) return
    const audio = document.getElementById("bgm")
    if (audio && audio.paused) {
      audio.play().catch(() => {})
    }
    window.setTimeout(navigate, 180)
  })
}

const initPhotoViewer = () => {
  const photo = document.getElementById("profilePhoto")
  const modal = document.getElementById("photoModal")
  const modalImg = document.getElementById("modalImg")
  if (!photo || !modal || !modalImg) return
  const desired = photo.getAttribute("src") || "./cover.jpg"
  const fallback = photo.getAttribute("data-fallback") || "./profile.jpg"
  const withBuster = (u) => {
    const raw = String(u || "").split("?")[0]
    if (!raw || raw.startsWith("data:")) return raw
    return `${raw}?v=${Date.now()}`
  }
  photo.src = withBuster(desired)
  let triedFallback = false
  photo.addEventListener(
    "error",
    () => {
      if (!triedFallback && fallback && fallback !== desired) {
        triedFallback = true
        photo.src = withBuster(fallback)
        return
      }
      const el = document.createElement("div")
      el.className = "toast is-show"
      el.textContent = "未找到 cover.jpg（封面）或 avatar.jpg（子页）。请把图片放到同目录并按名称保存"
      document.body.appendChild(el)
      window.setTimeout(() => el.remove(), 2200)
    },
    { once: true }
  )

  const open = () => {
    modal.classList.add("is-open")
    modal.setAttribute("aria-hidden", "false")
    modalImg.src = photo.currentSrc || photo.src
    document.documentElement.style.overflow = "hidden"
  }

  const close = () => {
    modal.classList.remove("is-open")
    modal.setAttribute("aria-hidden", "true")
    modalImg.classList.remove("is-zoom")
    document.documentElement.style.overflow = ""
  }

  photo.addEventListener("click", (e) => {
    e.preventDefault()
    e.stopPropagation()
    open()
  })

  modal.addEventListener("click", (e) => {
    const canClose = e.target?.closest?.("[data-close]") || e.target?.matches?.("[data-close]")
    if (canClose) close()
  })

  modalImg.addEventListener("dblclick", () => {
    modalImg.classList.toggle("is-zoom")
  })

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close()
  })
}

const initHubPhoto = () => {
  const photo = document.getElementById("hubPhoto")
  if (!photo) return
  const desired = photo.getAttribute("src") || "./avatar.jpg"
  const fallback = photo.getAttribute("data-fallback") || "./profile.jpg"
  const withBuster = (u) => {
    const raw = String(u || "").split("?")[0]
    if (!raw || raw.startsWith("data:")) return raw
    return `${raw}?v=${Date.now()}`
  }
  photo.src = withBuster(desired)
  let triedFallback = false
  photo.addEventListener(
    "error",
    () => {
      if (!triedFallback && fallback && fallback !== desired) {
        triedFallback = true
        photo.src = withBuster(fallback)
      }
    },
    { once: false }
  )
}

setYear()
bindPress()
initRouter()
initAutoplayMusic()
initMusicToggle()
initHomeTap()
initPhotoViewer()
initHubPhoto()
