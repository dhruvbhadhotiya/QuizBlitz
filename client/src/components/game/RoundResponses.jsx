export default function RoundResponses({ round }) {
  if (!round?.players.length) return null;

  const answered = round.players.filter(player => player.submitted).length;
  return (
    <details className="qb-stage-card">
      <summary className="cursor-pointer list-none px-5 py-4 text-sm font-medium text-stage-text marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream">
        <span className="flex items-center justify-between gap-3">
          <span>Student answers</span>
          <span className="qb-figure text-xs text-stage-muted">
            Q{round.questionIndex + 1} · {answered}/{round.players.length}
          </span>
        </span>
      </summary>
      <div className="qb-scroll max-h-80 overflow-auto px-5 pb-4">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stage-line text-stage-muted">
              <th scope="col" className="py-2 pr-4 font-medium">Student</th>
              <th scope="col" className="py-2 pr-4 font-medium">Answer</th>
              <th scope="col" className="py-2 font-medium">Result</th>
            </tr>
          </thead>
          <tbody>
            {round.players.map(player => (
              <tr key={player.playerId} className="border-b border-stage-line/50 last:border-0">
                <th scope="row" className="py-2.5 pr-4 font-medium text-stage-text">{player.nickname}</th>
                <td className="break-words py-2.5 pr-4 text-stage-muted">
                  {player.submitted ? player.text ?? player.choices.join(', ') : 'No answer'}
                </td>
                <td className="py-2.5 text-stage-muted">
                  {player.correct === true ? 'Correct' : player.correct === false ? 'Incorrect' :
                    player.submitted ? 'Recorded' : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
