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
- Keep journal PDFs as attachment rows linked to posts and serve private storage through signed links; this permits public reading without public buckets.
- Keep paid checkout disabled until a payment integration is explicitly connected; never simulate successful orders or payments.
