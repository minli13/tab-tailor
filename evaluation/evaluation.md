# Single-Agent vs. Multi-Agent Evaluation

## Objective

The purpose of this evaluation is to determine whether a team of specialized AI agents can produce a higher-quality Chrome extension than a single AI agent given the same customer request. Both approaches were tasked with creating Focus Friend, a customizable Pomodoro timer featuring a virtual cat companion and multiple color themes.

## Experimental Setup

**Single-Agent Approach**

- AI tool: Codex
- One agent was responsible for designing and developing the extension.
- The agent received the customer request in a single prompt.

**Multi-Agent Approach**

- AI tools: GitHub Copilot and Codex
- Specialized agents were assigned roles for project management, UI/UX design, extension development, frontend development, and quality assurance.
- Agents communicated through shared task and output files.
- The development process included a review and revision cycle.

## Functional Comparison

Both extensions successfully implemented the Pomodoro timer functionality and allowed users to switch between pink, lavender, and sage green themes. The multi-agent version included a circular progress indicator to visually represent the remaining time. Both timers functioned correctly during manual testing in the extensions.

## Visual Design and User Experience

The single-agent version had stronger overall visual aesthetic. The interface had better alignment, and its buttons had small animation and darker colors when hovered over to create a more responsive and engaging experience. The multi-agent version had some visual inconsistencies, like how the Focus label and timer was not properly centered, and the buttons' hover effects only changed colors. However, the multi-agent version had a more visually appealing cat companion. The character's expressions during focusing, resting, and completed timer states made the extension feel more engaging and personalized. The multi-agent version's circular progress indicator also improved the visual presentation of the timer.

## Quality Assurance and Development Process

The multi-agent approach had a structured quality assurance process. The QA agent reviewed the implementation, performed testing, and provided feedback for revisions. The responsibilities for multiple agents made it easier to track development progress, identify issues, and document improvements. However, the visual alignment issues show that a formal review process might not catch every issue. Future iterations could benefit from more specific visual acceptance criteria and additional testing.

## Limitations

The single-agent approach used only Codex while the multi-agent approach used both GitHub Copilot and Codex. The differences between AI tools, role instructions, and development workflows may also have influenced the results. The aesthetic quality and character appeal are subjective as well and was evaluated based on my personal observation.

## Conclusion

Overall, the multi-agent approach didn't outperform the single-agent approach in every category. The single-agent version showed stronger visual consistency, alignment, and interface animations. In comparison, the multi-agent version provided more visual functionality, a more expressive character, and included a structured testing and revision process. Based on these results, the multi-agent approach demonstrated an organized development workflow and independent quality assurance, and the single-agent approach showed the advantages of maintaining a unified design and implementation process.