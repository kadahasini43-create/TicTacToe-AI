import random

def print_board(board):
    print(f" {board[0]} | {board[1]} | {board[2]} ")
    print("---+---+---")
    print(f" {board[3]} | {board[4]} | {board[5]} ")
    print("---+---+---")
    print(f" {board[6]} | {board[7]} | {board[8]} \n")

def check_winner(board, player):
    # All possible winning lines
    win_conditions = [
        (0, 1, 2), (3, 4, 5), (6, 7, 8), # Rows
        (0, 3, 6), (1, 4, 7), (2, 5, 8), # Columns
        (0, 4, 8), (2, 4, 6)             # Diagonals
    ]
    return any(board[a] == board[b] == board[c] == player for a, b, c in win_conditions)

def play_game():
    board = [" " for _ in range(9)]
    current_player = "X"

    print("Welcome to Simple Tic-Tac-Toe! You are 'X', AI is 'O'.")
    print("Positions are numbered 0-8, reading left to right, top to bottom.\n")

    while " " in board:
        print_board(board)
        
        if current_player == "X":
            try:
                move = int(input("Choose a position (0-8): "))
                if move < 0 or move > 8 or board[move] != " ":
                    print("Invalid move. Spot taken or out of bounds. Try again.\n")
                    continue
            except ValueError:
                print("Please enter a valid number.\n")
                continue
        else:
            # Simple AI: Finds all empty spots and picks one at random
            empty_spots = [i for i, spot in enumerate(board) if spot == " "]
            move = random.choice(empty_spots)
            print(f"AI chose position {move}...\n")

        # Apply move
        board[move] = current_player

        # Check for win
        if check_winner(board, current_player):
            print_board(board)
            print(f"Game Over! {current_player} wins!")
            return

        # Switch player
        current_player = "O" if current_player == "X" else "X"

    print_board(board)
    print("Game Over! It's a tie!")

if __name__ == "__main__":
    play_game()
