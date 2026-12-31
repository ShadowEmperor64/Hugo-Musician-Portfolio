# Hugo Musician Portfolio 

currently tested with hugo v0.173.1

This theme is a customizable portfolio for musicians, based loosely off the port-hugo theme by tylersayshi. The example demo site for this theme is: https://alexmonro.net.

![Thumbnail](https://github.com/ShadowEmperor64/Hugo-Musician-Portfolio/blob/main/images/Hero_Landing.png)

![Screenshot](https://github.com/ShadowEmperor64/Hugo-Musician-Portfolio/blob/main/images/Image_Section.png)

## Features

- Responsive and customisable portfolio for musicians, featuring a biography, concert/event tiles and countdowns, announcement tiles, inbuilt youtube embedding, concert and photography galleries.
- Inbuilt reCAPTCHA verification for contact form, however a custom script will have to be self-written to send the filled out contact form to online form/emails.
- Inbuilt ipad and mobile support with layout customisations available to change.
- Light and Dark mode toggles with customised and responsive colour changes, 
- Inbuilt customisations and fixes to hugo-shortcode-gallery (it has to be installed via secondary theme, view example site hugo.toml for example)
- [tylersayshi] (https://github.com/tylersayshi) based hero image and initial styling

## Install theme on your hugo site

```
hugo new site your-site-name # if you already have a site ignore this line and the next
cd your-site-name
cd themes
git submodule add https://github.com/ShadowEmperor64/hugo-musician-portfolio-theme themes/hugo-musician-portfolio-theme
cd ..
hugo serve
```

Once you have done this, you may use the `exampleSite` folder as an example for how to set your project up. Edit the hugo.toml file to include the theme, and replicate the data used in the `exampleSite/data/content.yaml` file to fill in the fields for your front page. See /content/.../index for how to use certain aspects of the theme in relation to page types. Please also see the `exampleSite/config.toml` for guidance on setting up the more general site configurations.


## Credits

I'd like to express gratitude to [tylersayshi](https://github.com/tylersayshi/port-hugo), [somrat](https://github.com/somratpro/somrat), and [hugrid](https://github.com/aerohub/hugrid) for creating wonderful themes that I have used as a jumping off point. You may notice this theme is very similar in design to tylersayshi's port-hugo theme for my front page and much of the back-end stuff. 

## Contributing

Please feel free to post issues or make pull requests at any time. I am always open to collaboration.
