export default function Garage33Page() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold mb-4">Next Step: Garage33</h1>

        <p className="text-gray-700 mb-4">
          Your team completed the trial successfully. This is a good signal that
          you may be ready for the next validation step.
        </p>

        <div className="space-y-4 text-sm text-gray-700">
          <p>
            Garage33 is part of the startup ecosystem in Paderborn and its Incubator
            is designed to help individuals and teams validate their solution idea,
            build prototypes, and prepare for early funding.
          </p>

          <p>
            A practical next step is to prepare:
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li>your problem statement</li>
            <li>what you validated in the 2-week trial</li>
            <li>what prototype or MVP you already built</li>
            <li>why your team works well together</li>
          </ul>
        </div>

        <div className="mt-6 rounded-xl border bg-gray-50 p-4">
          <p className="font-medium">Suggested CTA for your MVP later:</p>
          <p className="mt-2 text-sm text-gray-700">
            “Your trial was successful. Consider applying to the Garage33 Incubator.”
          </p>
        </div>
      </div>
    </main>
  );
}