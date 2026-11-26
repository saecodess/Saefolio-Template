# Saefolio

A responsive portfolio template built with HTML, CSS, and JavaScript. It includes an animated WebGL orbit, project case studies, a printable resume, community rows, and optional Discord presence.

The repository opens with sample text and editable placeholder artwork. Replace the examples with your own work before publishing.

## Preview

![Desktop template preview](docs/preview-desktop.webp)

<details>
<summary>Phone preview</summary>

![Phone template preview](docs/preview-mobile.webp)

</details>

## Run locally

Use the **Use this template** button on GitHub to create your own repository. Clone that repository, open a terminal in its root, and start a local server.

~~~sh
python -m http.server 4173
~~~

Open [localhost:4173](http://localhost:4173). There is no dependency installation or build step. Use a local server so JavaScript modules and optional integrations load consistently.

## Configure your identity

Edit **assets/config.js**. Its values are applied by **assets/template.js** before the main interface starts.

~~~js
window.PORTFOLIO_CONFIG = {
  name: "Your Name",
  location: "Your city, Country",
  email: "hello@yourdomain.com",
  restrictInspection: false,
  contactEnabled: false,
  brand: {
    first: "YOUR",
    last: "NAME",
    initial: "Y"
  },
  headline: "I build backend systems, bots, websites, and tools.",
  portrait: "assets/portrait.webp",
  banner: "assets/banner.svg",
  timezone: "UTC",
  socials: {
    github: {
      username: "@yourhandle",
      url: "https://github.com/yourhandle"
    },
    discord: {
      id: "",
      username: "@yourhandle",
      url: "https://discord.com/users/YOUR_ID"
    },
    instagram: {
      username: "@yourhandle",
      url: "https://instagram.com/yourhandle"
    }
  },
  projectsModalData: {
    // Keep your project entries here.
  }
};
~~~

Keep the existing projectsModalData entries when editing the identity fields. The example above abbreviates that object.

| Field | Used for |
| --- | --- |
| name | Page title, profile name, resume, and identity copy |
| brand | Header mark, preloader, and hero title |
| location | Location text on both pages |
| headline | Hero introduction |
| email | Email links, copying, and contact delivery |
| portrait | Hero and profile images |
| banner | Profile and resume banner |
| timezone | Clock display using an IANA zone such as Europe/London |
| socials | Social destinations, handles, and optional Discord presence |
| contactEnabled | Enables contact delivery after you configure your email |
| restrictInspection | Optional deterrent for common inspection shortcuts |

Inspection deterrence defaults to off. Visitors control their browsers and can inspect downloaded frontend files. Keep credentials and private logic on a server.

## Projects and case studies

Edit projectsModalData.projectone and projectsModalData.projecttwo in **assets/config.js**.

Each entry accepts eyebrow, title, banner, bannerAlt, summary, whoUsesIt, whatIBuilt, engineeringDecisions, features, tech, and links. A link uses label, url, and primary.

The configuration updates the project title, summary, artwork, technology list, and case study. Edit the card action links directly in **index.html**. Each case study button uses a matching key, such as data-project="projectone".

To add a project, copy an existing article in the projects section, give it a unique ID, and add its case study entry to projectsModalData. Update data-splash-index and the matching SVG clip definition if the new card uses a paint effect.

The API panel contains sample data in **assets/main.js**. Change that object or replace it with your own backend integration. The template makes no request to the original author's services.

## Page copy and resume

The following content is edited directly in HTML.

| File or section | Content |
| --- | --- |
| index.html hero | Supporting copy and action labels |
| capabilities | Skills and service descriptions |
| about and experience | Biography and experience |
| communities | Community names, roles, icons, and links |
| socials | Supporting social copy |
| resume.html | Resume summary, roles, skills, and availability |

The resume includes focus filters and a print button. Replace the sample experience, then use **Print / Save PDF** and inspect the result before sharing it.

## Artwork and colors

The included SVG files are editable placeholders. Use your own images when preparing a real portfolio.

| File | Placement |
| --- | --- |
| assets/avatar.svg | Profile placeholder |
| assets/banner.svg | Signature banner |
| assets/project-one.svg | First project |
| assets/project-two.svg | Second project |
| assets/community.svg | Community icon placeholder |

Prefer compressed WebP images. Use a square portrait and a wide project image. Keep descriptive alternative text and explicit image dimensions.

Colors, fonts, spacing, and motion styles are in **assets/styles.css**. The resume has its own stylesheet at **assets/resume.css**. Orbit rendering is in **assets/accretion.js**.

## Discord presence

Discord presence is optional and disabled while socials.discord.id is empty.

1. Join the [Lanyard server](https://discord.gg/lanyard) using the Discord account you want to display.
2. Enable Developer Mode in Discord and copy your user ID.
3. Set socials.discord.id, username, and url in the configuration.
4. Reload the page and check the status.

The page refreshes presence once a minute while visible. A failed request leaves the profile link available. Read the [Lanyard documentation](https://github.com/Phineas/lanyard) for account visibility requirements.

## Contact form

The preview blocks message delivery until configured.

1. Set your real email in assets/config.js.
2. Set contactEnabled to true.
3. Publish the site and send a test message.
4. Complete the email confirmation requested by FormSubmit.
5. Confirm that the message arrives and that the direct email fallback works.

Delivery uses [FormSubmit](https://formsubmit.co/). Its activation requirements and service availability apply. To use another provider, change the submit handler in assets/main.js and the form action in index.html.

Never put an API secret in assets/config.js or another browser file.

## Community rows

Edit the original .ticker-group in each row of the communities section. Each item contains its name, role, image, and destination. JavaScript creates the visual duplicate used by the loop.

Keep the original groups short enough to scan. Mirrored links are excluded from keyboard navigation. Under reduced motion, the rows use their static layout.

## Deploy on Vercel

1. Create a repository from this template and push your edits.
2. Import that repository in Vercel.
3. Choose **Other** as the framework preset.
4. Leave the build and install commands empty.
5. Use the repository root as the output directory.
6. Deploy and test the public URL.

The included vercel.json supplies the static deployment settings and basic response headers. The template has no server credentials or personal deployment binding.

For another static host, publish the repository root and configure response headers using that host's settings.

## Performance and accessibility

Wheel scrolling stays native. Pointer updates are limited to one write per animation frame. The orbit caps its rendering budget and rests on smaller screens, hidden tabs, dialogs, and reduced motion. A static fallback covers unavailable WebGL.

Test keyboard navigation, phone layouts, dialogs, contact delivery, and image loading after customization. Check the resume print layout separately.

## Project files

~~~text
index.html
resume.html
vercel.json
assets/
  config.js
  template.js
  main.js
  accretion.js
  inspection-guard.js
  styles.css
  resume.js
  resume.css
  avatar.svg
  banner.svg
  project-one.svg
  project-two.svg
  community.svg
docs/
  preview-desktop.webp
  preview-mobile.webp
~~~

## License

MIT. See [LICENSE](LICENSE).
