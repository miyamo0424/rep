import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import MainPage from '../pages/MainPage';
import { useStore } from '../state/store';

beforeEach(()=>{
  useStore.setState({ db: { __version:1, user:{level:1,xp:0}, tags:[], exercises:[], sessions:[], prs:[], xpEvents:[] } });
});

describe('UI smoke', ()=>{
  it('renders main page', ()=>{
    render(<MainPage />);
    expect(screen.getByText(/Exercises/)).toBeTruthy();
  });
});
