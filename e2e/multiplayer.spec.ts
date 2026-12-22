import { expect, test } from '@playwright/test';

test.describe('Connect 4 Multiplayer E2E', () => {
  test('two players sign in as guests, join a room, and play to a Connect 4 win', async ({
    browser,
  }) => {
    test.skip(
      !process.env.EXPO_PUBLIC_SUPABASE_URL ||
        !process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY to run live multiplayer E2E.',
    );

    const ctx1 = await browser.newContext();
    const ctx2 = await browser.newContext();
    const p1 = await ctx1.newPage();
    const p2 = await ctx2.newPage();

    try {
      await Promise.all([p1.goto('/'), p2.goto('/')]);

      // Both players continue as guests
      await p1.getByTestId('guest-signin-button').click();
      await p2.getByTestId('guest-signin-button').click();

      // Player 1 creates a room
      await p1.getByTestId('create-game-button').click();
      const joinCodeEl = p1.getByTestId('room-join-code');
      await expect(joinCodeEl).toBeVisible();
      const joinCode = (await joinCodeEl.textContent())?.trim() ?? '';
      expect(joinCode).toMatch(/^[A-Z0-9]{6}$/);

      // Player 2 joins with the 6-char room code
      await p2.getByTestId('join-code-input').fill(joinCode);
      await p2.getByTestId('join-game-button').click();

      // Both players should see the active board
      await expect(p1.getByTestId('turn-banner')).toContainText(/your turn/i);
      await expect(p2.getByTestId('turn-banner')).toContainText(/opponent/i);

      // Player 1 stacks column 0; Player 2 stacks column 1 -> P1 wins vertically in 7 moves
      for (let move = 0; move < 3; move += 1) {
        await p1.getByTestId('col-button-0').click();
        await expect(p2.getByTestId('turn-banner')).toContainText(/your turn/i);
        await p2.getByTestId('col-button-1').click();
        await expect(p1.getByTestId('turn-banner')).toContainText(/your turn/i);
      }

      // Winning 4th disc for Player 1 in column 0
      await p1.getByTestId('col-button-0').click();

      await expect(p1.getByTestId('game-result-banner')).toContainText(/you win/i);
      await expect(p2.getByTestId('game-result-banner')).toContainText(/red wins|opponent wins|you lose/i);
    } finally {
      await ctx1.close();
      await ctx2.close();
    }
  });
});
