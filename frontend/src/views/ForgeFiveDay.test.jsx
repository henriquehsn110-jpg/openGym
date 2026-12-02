// @vitest-environment happy-dom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import {it,expect} from 'vitest'
import ForgeWorkouts from './ForgeWorkouts.jsx'
import {useStore,freshState} from '../store/useStore.js'
import {EXIDX} from '../lib/exercises.js'
import {installFiveDayWeek} from '../lib/forge-five-day.js'
globalThis.IS_REACT_ACT_ENVIRONMENT=true
it('activates five weekdays only on request and preserves the history and saved routines on retry',()=>{
 const previous={id:'old',name:'Ficha antiga',ex:[]}
 useStore.setState({S:{...freshState(),routines:[previous],week:{6:['old']},workouts:[{id:'done'}]}})
 const host=document.createElement('div'),root=createRoot(host)
 act(()=>root.render(<MemoryRouter initialEntries={['/my-training?plan=semana-dez26']}><ForgeWorkouts/></MemoryRouter>))
 expect(useStore.getState().S.week).toEqual({6:['old']})
 act(()=>[...host.querySelectorAll('button')].find(el=>el.textContent==='Ativar meu plano semanal').click())
 expect(host.querySelectorAll('.forge-routine-picker button')).toHaveLength(5)
 act(()=>useStore.getState().update(installFiveDayWeek))
 const s=useStore.getState().S
 expect(Object.keys(s.week)).toEqual(['1','2','3','4','5'])
 expect(s.routines).toHaveLength(6)
 expect(s.routines.slice(1).map(r=>r.ex.length)).toEqual([7,5,3,7,5])
 for(const r of s.routines.slice(1)) for(const e of r.ex) expect(EXIDX[e.id]).toBeTruthy()
 expect(s.workouts[0].id).toBe('done')
 act(()=>root.unmount())
})
