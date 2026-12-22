// One player across all reveals. A deliberate pause lasts until the viewer presses Play.
export function setupMusic(notice) {
  const audio = document.querySelector('#soundtrack')
  const controls = [...document.querySelectorAll('.music')]
  let intention = 'first'
  let request = 0
  function render(){
    const playing = !audio.paused
    for(const b of controls){
      b.setAttribute('aria-pressed',String(playing))
      b.setAttribute('aria-label',playing?'Pause music':'Play music')
      b.title = (playing?'Pause':'Play')+' “Snow Day”'
      b.lastElementChild.textContent = playing?'Pause music':'Play music'
    }
  }
  async function play(){
    const seq = ++request
    intention='play'
    try{
      await audio.play()
    }catch(err){
      if(seq!==request || err.name==='AbortError')return
      intention='pause'
      notice('Music paused. Tap Play music to try again.')
    }
    render()
  }
  function pause(){
    request++
    intention='pause'
    audio.pause()
    render()
  }
  for(const btn of controls)btn.addEventListener('click',e=>{
    e.stopPropagation()
    if(audio.paused)play()
    else pause()
  })
  // Start from a real interaction, including a tap on a gift.
  function firstInteraction(e){
    if(intention!=='first'||e.target.closest('.music, #guide, dialog, a'))return
    if(e.type==='keydown' && !['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key))return
    if(e.type==='pointerup' && (e.button!==0 || !e.isPrimary))return
    play()
  }
  for(const name of ['pointerup','keydown','click'])document.addEventListener(name,firstInteraction,true)
  for(const name of ['playing','pause','error'])audio.addEventListener(name,render)
  document.addEventListener('visibilitychange',()=>{
    if(intention!=='play')return
    if(document.hidden){request++;audio.pause()}
    else play()
  })
  render()
}
