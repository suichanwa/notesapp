# Tasks to Fix



## Logic Issues

- [done] if you will not write the title will be preselected "Untitled", it hasn't to be leave blank space
- [done] the smallest visible amount of time is 1 hour, should be at least 1 minute
- [done] If the title is not entered, it defaults to 'Untitled', but leaving it blank is not allowed

---

## Bugs
    - (Here I proceed from assuming that you do the "thing" but it didn't worked)

- [ ] if i have more then 6 notes the last notes don't can be seen fully
- [ ] menu didn't close after tap in other place but menu, and it didn't work everywhere

---

## Design Issues

- [ ] grid & list view could be in a button, but the name will be change every time you press and change the style 
     - Comment: file: Menu.tsx,   ![alt text](grid_list_view.png "Title")
- [ ] when you go to settings title "Settings" isn't on the center

---
---

# Prompts



## Logic Issues

- [ ] **If the title is not entered, it defaults to 'Untitled', but leaving it blank is not allowed**  
    
  "Change the logic for handling note titles. If the user doesn't enter a title, automatically set the value to 'Untitled', but do not allow an empty field. Ensure this value is applied immediately when creating the note, not just after saving."

  - [ ] **The smallest time interval is 1 hour, but it should be at least 1 minute**  
    
  "Update the time settings in the interface so that the minimum interval is 1 minute instead of 1 hour. Check all components related to time selection and update them to support 1-minute intervals."

  - [ ] **Pinned notes are not shown as pinned until exiting edit mode**  
    
  "Add a visual indicator that shows a note is pinned immediately after pinning, without needing to exit edit mode. If a 'pinned' flag is used, display an icon or text indicating the note is pinned."

---

  ## Bugs

- [ ] **Menu doesn't close after tapping outside the menu, and it doesn't work everywhere**  
  
  "Fix the code so that the menu closes when tapping anywhere outside the menu. Ensure this works on all screens and in all interaction scenarios. If there are event handlers, add a check so that a click outside the menu triggers its closure."

- [ ] **If there are more than 6 notes, the last notes are not fully visible**  
    
  "Fix the note list display so that all notes are visible even if there are more than 6. Add scrolling or dynamic container expansion to display all notes. Ensure the interface remains user-friendly."

---

## Design Issues

- [ ] **The title 'Settings' is not centered when navigating to settings**  
    
  "Review the code responsible for displaying the 'Settings' title on the settings screen. Ensure the title is horizontally centered. If CSS or similar styling tools are used, adjust the text alignment to 'center'."

- [ ] **Grid & List view toggle button should change its name dynamically**  
   
  "Implement a button that toggles between grid and list views. Ensure the button's label changes dynamically to reflect the current view (e.g., 'Switch to Grid' when in list view and 'Switch to List' when in grid view). Update the button's text and functionality each time it is pressed to ensure consistency and clarity for the user."