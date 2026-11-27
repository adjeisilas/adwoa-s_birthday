// Static markup for every page. The scripts in /public/js bring it to life.
export default function Experience() {
  return (
    <>
      <canvas id="dust" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="glow" aria-hidden="true" />
      <canvas id="fx" aria-hidden="true" />

      <header className="chrome">
        <span className="folio">
          <span id="folioNow">00</span>
          <i />
          <span id="folioAll">00</span>
        </span>
        <button className="sound" id="soundBtn" aria-label="Toggle music" hidden>
          <span /><span /><span /><span />
        </button>
      </header>

      <main id="stage">
        {/* countdown lock */}
        <section className="scene dark" data-id="countdown">
          <div className="wrap center">
            <p className="kicker">a little something · <span id="cdDate">18 · XII</span></p>
            <h1 className="display">Not yet,<br /><em>curious one.</em></h1>
            <div className="clock" id="clock">
              <div><b id="cdD">00</b><small>days</small></div>
              <div><b id="cdH">00</b><small>hours</small></div>
              <div><b id="cdM">00</b><small>min</small></div>
              <div><b id="cdS">00</b><small>sec</small></div>
            </div>
            <p className="whisper">It&apos;s still being wrapped. Come back on your day.</p>
            <div className="teaser" id="teaser" hidden>
              <p className="kicker" id="teaserKicker" />
              <div className="teaser-photo" id="teaserPhotoWrap" hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img id="teaserPhoto" alt="" />
              </div>
              <p className="teaser-text" id="teaserText" />
              <div className="teaser-dots" id="teaserDots" />
            </div>
          </div>
        </section>

        {/* opening */}
        <section className="scene dark" data-id="intro">
          <div className="wrap center">
            <p className="kicker reveal">someone made this just for you</p>
            <h1 className="display huge reveal" id="introName">—</h1>
            <p className="script reveal" id="introNick" />
            <button className="btn pill reveal" data-next="" id="openGift">
              Open your gift <span className="heart">♥</span>
            </button>
            <p className="hint reveal">sound on, if you can</p>
            <button className="btn ink small light-ink" id="jumpLetters" hidden>or go straight to your open-when letters →</button>
          </div>
        </section>

        {/* hello on paper */}
        <section className="scene paper" data-id="hello">
          <div className="wrap center narrow">
            <p className="kicker">page one</p>
            <h2 className="display" id="helloTitle" />
            <p className="body" id="helloText" />
            <button className="btn ink" data-next="">Keep going →</button>
          </div>
        </section>

        {/* quiz */}
        <section className="scene dark" data-id="quiz">
          <div className="wrap narrow">
            <p className="kicker"><span id="quizStep">1</span> of <span id="quizAll">3</span> · a tiny quiz</p>
            <h2 className="display mid" id="quizQ" />
            <div className="options" id="quizOpts" />
            <div className="reply" id="quizReply" hidden>
              <p />
              <button className="btn pill" id="quizNext">Next →</button>
            </div>
          </div>
        </section>

        {/* reasons */}
        <section className="scene dark" data-id="reasons">
          <div className="wrap">
            <p className="kicker">tap a card to turn it over</p>
            <h2 className="display mid">If I lost a thousand reasons,<br /><em>I&apos;d still find another.</em></h2>
            <div className="deck" id="deck" />
            <button className="btn pill" data-next="" id="reasonsNext" hidden>That&apos;s not even all of them →</button>
          </div>
        </section>

        {/* memories ring */}
        <section className="scene dark" data-id="memories">
          <div className="wrap wide">
            <p className="kicker">drag to spin · tap to look closer</p>
            <h2 className="display mid">Us, <em>so far.</em></h2>
            <div className="ring-stage" id="ringStage">
              <div className="ring" id="ring" />
              <div className="ring-floor" />
            </div>
            <button className="btn pill" data-next="">Wait — there&apos;s more →</button>
          </div>
        </section>

        {/* night sky */}
        <section className="scene dark" data-id="sky">
          <canvas id="skyCanvas" />
          <div className="sky-ui">
            <div className="sky-top">
              <p className="kicker" id="skyKicker" />
              <h2 className="display mid" id="skyTitle" />
            </div>
            <div className="sky-bottom">
              <p className="hint" id="skyHint">drag to look around the sky</p>
              <button className="btn pill" data-next="">Keep going →</button>
            </div>
          </div>
        </section>

        {/* video */}
        <section className="scene dark" data-id="video">
          <div className="wrap">
            <p className="kicker">press play</p>
            <h2 className="display mid">A moment <em>for you.</em></h2>
            <figure className="reel">
              <video id="reel" playsInline preload="metadata" controls />
              <div className="reel-empty" id="reelEmpty" hidden>
                <p>No video yet.</p>
                <small>
                  Put an .mp4 in <code>public/media/videos</code> and list it in <code>birthday.config.ts</code>.<br />
                  (Only you see this note — in preview.)
                </small>
              </div>
              <figcaption id="reelCap" />
            </figure>
            <div className="reel-tabs" id="reelTabs" />
            <button className="btn pill" data-next="">Now, the important part →</button>
          </div>
        </section>

        {/* 3D cake */}
        <section className="scene dark" data-id="cake">
          <canvas id="cakeCanvas" />
          <div className="cake-ui">
            <div className="cake-top">
              <p className="kicker">happy birthday</p>
              <h2 className="display mid" id="cakeName" />
            </div>
            <div className="cake-bottom">
              <p className="whisper" id="cakeHint">
                Close your eyes. Make a wish.<br />Then blow — or tap the flames.
              </p>
              <div className="cake-actions">
                <button className="btn ghost" id="micBtn">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path
                      d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"
                      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
                    />
                  </svg>
                  {" Blow into the mic"}
                </button>
              </div>
              <button className="btn pill" data-next="" id="cakeNext" hidden>Your wish is on its way →</button>
            </div>
          </div>
        </section>

        {/* letter */}
        <section className="scene paper" data-id="letter">
          <div className="wrap center">
            <div className="envelope" id="envelope">
              <div className="env-back" />
              <div className="letter" id="letter">
                <div className="letter-inner" id="letterInner" />
              </div>
              <div className="env-front" />
              <div className="env-flap" />
              <button className="seal" id="seal" aria-label="Open the letter"><span>18</span></button>
            </div>
            <p className="hint ink-hint" id="envHint">break the seal</p>
            <button className="btn ink" data-next="" id="letterNext" hidden>Keep going →</button>
          </div>
        </section>

        {/* wishes */}
        <section className="scene paper" data-id="wishes">
          <div className="wrap center narrow">
            <p className="kicker">for the year ahead</p>
            <h2 className="display">A new chapter <em>begins.</em></h2>
            <p className="body">Pick the ones you want. (I&apos;m wishing all of them for you anyway.)</p>
            <div className="chips" id="chips" />
            <button className="btn ink" id="wishesNext">Seal them in →</button>
          </div>
        </section>

        {/* scratch card gift */}
        <section className="scene dark" data-id="gift">
          <div className="wrap center narrow">
            <p className="kicker" id="giftHint" />
            <h2 className="display mid" id="giftTitle" />
            <div className="scratch" id="scratch">
              <div className="scratch-under">
                <p className="scratch-reveal" id="giftReveal" />
                <div id="giftLines" />
              </div>
              <canvas id="scratchCanvas" />
            </div>
            <button className="btn pill" data-next="" id="giftNext" hidden>I can&apos;t wait →</button>
          </div>
        </section>

        {/* open-when letters */}
        <section className="scene paper" data-id="openwhen">
          <div className="wrap center">
            <p className="kicker">for later · keep these</p>
            <h2 className="display">Open <em>when…</em></h2>
            <p className="body">Little letters for the days after today. Come back to them whenever you need one.</p>
            <div className="ow-grid" id="owGrid" />
            <button className="btn ink" id="owNext">Keep going →</button>
          </div>
          <div className="ow-modal" id="owModal" hidden>
            <article className="ow-letter">
              <button className="lb-close ink-x" id="owClose" aria-label="Close">×</button>
              <p className="kicker" id="owLabel" />
              <p className="ow-text" id="owText" />
              <p className="ow-sign" id="owSign" />
            </article>
          </div>
        </section>

        {/* her reply */}
        <section className="scene paper" data-id="reply">
          <div className="wrap center narrow">
            <p className="kicker">before you go</p>
            <h2 className="display" id="replyTitle" />
            <p className="body" id="replyPrompt" />
            <form className="note" id="replyForm">
              <textarea id="replyText" rows={6} maxLength={4000} placeholder="Dear you…" aria-label="Your message" />
              <div className="attach">
                <label className="att-btn">
                  <input type="file" accept="image/*" id="replyPhoto" hidden />
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                  <span>Add a photo</span>
                </label>
                <button type="button" className="att-btn" id="recBtn">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  <span id="recLabel">Record a voice note</span>
                </button>
              </div>
              <div className="att-preview" id="attPreview" hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img id="photoPreview" alt="" hidden />
                <audio id="voicePreview" controls hidden />
                <button type="button" className="att-remove" id="attRemove">remove</button>
              </div>
              <p className="att-err" id="attErr" hidden />
              <button className="btn pill" type="submit" id="replySend">Send it ♥</button>
            </form>
            <p className="body sent" id="replySent" hidden>Delivered. I&apos;ll read it the second I see it.</p>
            <button className="btn ink small" data-next="" id="replySkip">maybe later →</button>
          </div>
        </section>

        {/* finale */}
        <section className="scene dark" data-id="finale">
          <div className="wrap center narrow">
            <p className="kicker">18 · 12</p>
            <p className="body light" id="finaleLine" />
            <div className="bigheart" aria-hidden="true">
              <svg viewBox="0 0 100 92">
                <path d="M50 88C20 66 4 50 4 30 4 15 15 4 29 4c9 0 16 5 21 12C55 9 62 4 71 4c14 0 25 11 25 26 0 20-16 36-46 58z" />
              </svg>
            </div>
            <h2 className="display huge" id="finaleName" />
            <p className="script" id="finaleSign" />
            <div className="finale-actions">
              <button className="btn ghost" id="toLetters">Your open-when letters</button>
              <button className="btn ghost" id="replay">↺ Start again</button>
            </div>
          </div>
        </section>
      </main>

      <div className="lightbox" id="lightbox" hidden>
        <button className="lb-close" aria-label="Close">×</button>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="lbImg" alt="" />
          <figcaption id="lbCap" />
        </figure>
      </div>

      <audio id="music" loop preload="auto" />
    </>
  );
}
