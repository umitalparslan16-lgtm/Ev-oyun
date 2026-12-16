import { render } from 'preact';
import { App } from './App';
import { registerSW } from './sw';
import { hazirla } from './ses';
import './stil.css';

render(<App />, document.getElementById('app')!);
registerSW();
hazirla();
