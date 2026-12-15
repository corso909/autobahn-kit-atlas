<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## App structure
- Keep site content in the admin-controlled singleton settings record and render only owner-created journal entries; this keeps the public site editable without sample-content fallbacks.
- Keep kit publishing in admin-only row-level policies, with public reads limited to published kits; author access must never imply store access.
- Keep role mutations in authenticated server functions that verify the required admin or top-admin status; frontend visibility is not authorization. The earliest admin is the top admin, and only that account can delegate activity-log reads to explicit activity viewers.
- Keep journal PDFs as attachment rows linked to posts; serve public files through a no-store endpoint that verifies a current public reference before streaming from private storage, so withdrawn files cannot be fetched through new site links.
- Record access, site-setting and journal mutations with database triggers into append-only activity history; this keeps recording atomic and independent of which UI performs the change.
- Keep unit tests in a standalone Vitest configuration without route compilation; this lets server authorization handlers be tested with controlled clients.
- Keep paid checkout disabled until a payment integration is explicitly connected; never simulate successful orders or payments.
