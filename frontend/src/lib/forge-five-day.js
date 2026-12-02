import {chooseFixedWeek} from './rotation.js'

const strength = (id, sets, min, max = min, restSec = 90) => ({
  id, mode: 'reps', sets, reps: min, repsMin: min, repsMax: max, restSec
})
const heavy = (id, sets, reps) => ({
  ...strength(id, sets, reps), note: 'Se necessário, descanse 2–3 minutos para manter a execução.'
})
const sessions = [
  ['Superiores A', [
    heavy('0025',3,8), strength('0047',2,10), strength('2330',3,10), strength('1323',2,10),
    strength('0334',2,12), strength('0241',2,12), strength('0031',2,12)
  ]],
  ['Pernas A', [
    heavy('0043',3,8), heavy('0085',3,8), strength('0739',2,10),
    strength('0586',2,12), strength('0605',3,15)
  ]],
  ['Cardio e abdômen', [
    {id:'2259', mode:'cardio', sets:1, min:35, note:'5 min leves e 25–35 min moderados. Caminhada rápida, bicicleta ou elíptico.'},
    {...strength('0276',2,6,10,60), side:true},
    {id:'0715', mode:'time', sets:2, sec:20, restSec:60, note:'20–30 segundos de cada lado por série.'}
  ]],
  ['Superiores B', [
    strength('0314',3,8,10,120), strength('9698',3,8,12,120), strength('0603',2,8,12),
    strength('1047',2,10,12), strength('0602',2,12,15), strength('0200',2,10,15),
    strength('0313',2,10,12)
  ]],
  ['Pernas B', [
    strength('0739',3,8,10,120), strength('1060',3,8,12,120),
    {...strength('0381',2,8,10,120),side:true}, strength('0599',2,10,15), strength('0594',3,12,20)
  ]]
]
export function installFiveDayWeek(s) {
  chooseFixedWeek(s)
  const week = {}
  for (const [index, [name, ex]] of sessions.entries()) {
    const day = index + 1
    const id = 'forge-week-dec26-' + day
    if (!s.routines.some(r => r.id === id)) s.routines.push({id, name, ex:structuredClone(ex)})
    week[day] = [id]
  }
  s.week = week
  s.forgeFiveDayWeek = true
  s.forgeTitanLoaded = true
}
