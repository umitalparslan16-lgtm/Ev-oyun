import { render } from 'preact';
import { App } from './App';
import { registerSW } from './sw';
import './stil.css';

render(<App />, document.getElementById('app')!);
registerSW();
