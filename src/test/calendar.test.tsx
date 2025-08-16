import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import CalendarPage from '../pages/CalendarPage';
import { useStore } from '../state/store';

useStore.setState({ db: { __version:1, user:{level:1,xp:0}, tags:[], exercises:[], sessions:[], prs:[], xpEvents:[] } });

describe('Calendar page', ()=>{
  it('renders without crashing', ()=>{
    const { container } = render(<CalendarPage />);
    expect(container).toBeTruthy();
  });
});
