export const activationMailTemplate = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Document</title>
    <style>
      @import url("https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap");

      * {
        padding: 0;
        margin: 0;
        font-family: "Montserrat", sans-serif;
        font-size: 16px;
      }

      .aAU {
        background: #f3f5f8 !important;
      }

      body {
        background: #f3f5f8;
        font-size: 16px;
        max-width: 800px;
        margin: 0 auto;
        padding: 3%;
      }

      img {
        max-width: 100%;
      }
    </style>
    <link
      rel="preload"
      href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap"
      as="font"
      crossorigin
    />
  </head>
  <body>
    <div
      style="
        width: 100%;
        background-color: #f3f5f8;
        font-family: 'Montserrat', sans-serif;
        padding: 30px 0;
      "
    >
      <div
        style="
          width: 670px;
          height: auto;
          background: #fff;
          margin: 0 auto;
          padding: 10px 30px;
          border-radius: 32px;
        "
      >
        <table style="width: 100%">
          <table style="width: 100%">
            <tbody>
              <tr>
                <td>
                  <div
                    style="
                      text-align: center;
                      padding: 10px;
                      margin-bottom: 40px;
                    "
                  >
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_453594556125f10dfea666f8b1ce165114824d5415635eddc162c9af98bb5832/images/capture_decran_20240725_103654.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <table style="width: 100%">
            <tbody>
              <tr>
                <td>
                  <div style="text-align: center">
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_0bcc16299b1f6bd48e5f4a97e877cdfc7e3341464a1845638b8040d37353c763/images/capture_decran_20240725_112937.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <h1
            style="
              font-size: 26px;
              width: 100%;
              text-align: center;
              margin-top: 20px;
            "
          >
            Réactivation de votre compte <br />
            ANaGeM
          </h1>
          <div style="margin-top: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Bonjour {{username}}
            </h3>
            <p style="margin-top: 10px">
              Nous avons le plaisir de vous informer que votre compte sur ANaGeM
              a été réactivé avec succès.
            </p>
            <p style="margin: 20px 0">
              Vous pouvez désormais accéder à votre compte et profiter de toutes
              les fonctionnalités de notre plateforme. Nous vous remercions pour
              votre patience et votre compréhension.
            </p>
            <p style="margin: 20px 0">Cordialement, l’ANaGeM</p>
          </div>
          <div style="margin-top: 20px; margin-bottom: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Besoin d’aide ?
            </h3>
            <p style="margin-top: 5px">
              Contactez-nous par e-mail
              <a
                href="mailto:anagembenin@support.me"
                class="email"
                target="_blank"
                >anagembenin@support.me</a
              >
              , chat ou téléphone 98023415.
            </p>
          </div>

          <hr
            style="width: 100%; margin-top: 80px; border: 1px solid #c6d6ec"
          />
          <table style="width: 100%; padding-top: 20px">
            <tbody>
              <tr>
                <td>
                  <div style="text-align: center; padding: 10px">
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_152857e18c42ac26270d49d9d31535951878abf50cc1d8949fbf361f6e87f84b/images/capture_decran_20240725_121046.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </table>
      </div>
    </div>
  </body>
</html>
`;

export const otpMailTemplate = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Document</title>
    <style>
      @import url("https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap");

      * {
        padding: 0;
        margin: 0;
        font-family: "Montserrat", sans-serif;
        font-size: 16px;
      }

      .aAU {
        background: #f3f5f8 !important;
      }

      body {
        background: #f3f5f8;
        font-size: 16px;
        max-width: 800px;
        margin: 0 auto;
        padding: 3%;
      }

      img {
        max-width: 100%;
      }
    </style>
    <link
      rel="preload"
      href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap"
      as="font"
      crossorigin
    />
  </head>
  <body>
    <div
      style="
        width: 100%;
        background-color: #f3f5f8;
        font-family: 'Montserrat', sans-serif;
        padding: 30px 0;
      "
    >
      <div
        style="
          width: 670px;
          height: auto;
          background: #fff;
          margin: 0 auto;
          padding: 10px 30px;
          border-radius: 32px;
        "
      >
        <table style="width: 100%">
          <table style="width: 100%">
            <tbody>
              <tr>
                <td>
                  <div
                    style="
                      text-align: center;
                      padding: 10px;
                      margin-bottom: 40px;
                    "
                  >
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_453594556125f10dfea666f8b1ce165114824d5415635eddc162c9af98bb5832/images/capture_decran_20240725_103654.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Bonjour {{username}}
            </h3>
            <p style="margin-top: 10px">Voici votre code de vérification :</p>
            <p style="margin: 20px 0; font-size: 20px; font-weight: bold">
              {{code}}
            </p>

            <p style="margin-top: 10px">Merci.</p>
          </div>
          <div style="margin-top: 20px; margin-bottom: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Besoin d’aide ?
            </h3>
            <p style="margin-top: 5px">
              Contactez-nous par e-mail
              <a
                href="mailto:anagembenin@support.me"
                class="email"
                target="_blank"
                >anagembenin@support.me</a
              >
              , chat ou téléphone 98023415.
            </p>
          </div>

          <hr
            style="width: 100%; margin-top: 80px; border: 1px solid #c6d6ec"
          />
          <table style="width: 100%; padding-top: 20px">
            <tbody>
              <tr>
                <td>
                  <div style="text-align: center; padding: 10px">
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_152857e18c42ac26270d49d9d31535951878abf50cc1d8949fbf361f6e87f84b/images/capture_decran_20240725_121046.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </table>
      </div>
    </div>
  </body>
</html>
`;

export const passwordResetMailTemplate = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Document</title>
    <style>
      @import url("https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap");

      * {
        padding: 0;
        margin: 0;
        font-family: "Montserrat", sans-serif;
        font-size: 16px;
      }

      .aAU {
        background: #f3f5f8 !important;
      }

      body {
        background: #f3f5f8;
        font-size: 16px;
        max-width: 800px;
        margin: 0 auto;
        padding: 3%;
      }

      img {
        max-width: 100%;
      }
    </style>
    <link
      rel="preload"
      href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap"
      as="font"
      crossorigin
    />
  </head>
  <body>
    <div
      style="
        width: 100%;
        background-color: #f3f5f8;
        font-family: 'Montserrat', sans-serif;
        padding: 30px 0;
      "
    >
      <div
        style="
          width: 670px;
          height: auto;
          background: #fff;
          margin: 0 auto;
          padding: 10px 30px;
          border-radius: 32px;
        "
      >
        <table style="width: 100%">
          <table style="width: 100%">
            <tbody>
              <tr>
                <td>
                  <div
                    style="
                      text-align: center;
                      padding: 10px;
                      margin-bottom: 40px;
                    "
                  >
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_453594556125f10dfea666f8b1ce165114824d5415635eddc162c9af98bb5832/images/capture_decran_20240725_103654.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <table style="width: 100%">
            <tbody>
              <tr>
                <td>
                  <div style="text-align: center">
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_fa1c7762617d8d3ce4502fbbdf6fa928893cdbb2597a078254d79d22b611bef5/images/capture_decran_20240725_104900.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <h1
            style="
              font-size: 26px;
              width: 100%;
              text-align: center;
              margin-top: 20px;
            "
          >
            Réinitialisation de mot de passe
          </h1>
          <div style="margin-top: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Bonjour {{username}}
            </h3>
            <p style="margin-top: 10px">
              Voici le code dont vous avez besoin pour réinitialiser votre mot
              de passe :
            </p>

            <p style="margin: 20px 0; font-size: 20px; font-weight: bold">
              {{code}}
            </p>
            <p style="margin-top: 10px">Cordialement, l’ANaGeM</p>
          </div>
          <div style="margin-top: 20px; margin-bottom: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Besoin d’aide ?
            </h3>
            <p style="margin-top: 5px">
              Contactez-nous par e-mail
              <a
                href="mailto:anagembenin@support.me"
                class="email"
                target="_blank"
                >anagembenin@support.me</a
              >
              , chat ou téléphone 98023415.
            </p>
          </div>

          <hr
            style="width: 100%; margin-top: 80px; border: 1px solid #c6d6ec"
          />
          <table style="width: 100%; padding-top: 20px">
            <tbody>
              <tr>
                <td>
                  <div style="text-align: center; padding: 10px">
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_152857e18c42ac26270d49d9d31535951878abf50cc1d8949fbf361f6e87f84b/images/capture_decran_20240725_121046.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </table>
      </div>
    </div>
  </body>
</html>

`

export const welcomeMailTemplate = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Document</title>
    <style>
      @import url("https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap");

      * {
        padding: 0;
        margin: 0;
        font-family: "Montserrat", sans-serif;
        font-size: 16px;
      }

      .aAU {
        background: #f3f5f8 !important;
      }

      body {
        background: #f3f5f8;
        font-size: 16px;
        max-width: 800px;
        margin: 0 auto;
        padding: 3%;
      }

      img {
        max-width: 100%;
      }
    </style>
    <link
      rel="preload"
      href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap"
      as="font"
      crossorigin
    />
  </head>
  <body>
    <div
      style="
        width: 100%;
        background-color: #f3f5f8;
        font-family: 'Montserrat', sans-serif;
        padding: 30px 0;
      "
    >
      <div
        style="
          width: 670px;
          height: auto;
          background: #fff;
          margin: 0 auto;
          padding: 10px 30px;
          border-radius: 32px;
        "
      >
        <table style="width: 100%">
          <table style="width: 100%">
            <tbody>
              <tr>
                <td>
                  <div
                    style="
                      text-align: center;
                      padding: 10px;
                      margin-bottom: 40px;
                    "
                  >
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_453594556125f10dfea666f8b1ce165114824d5415635eddc162c9af98bb5832/images/capture_decran_20240725_103654.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <table style="width: 100%">
            <tbody>
              <tr>
                <td>
                  <div style="text-align: center">
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_0bcc16299b1f6bd48e5f4a97e877cdfc7e3341464a1845638b8040d37353c763/images/capture_decran_20240725_112937.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <h1
            style="
              font-size: 20px;
              width: 100%;
              text-align: center;
              margin-top: 20px;
            "
          >
            Bienvenue sur ANaGeM !
          </h1>
          <div style="margin-top: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Bonjour {{username}}
            </h3>
            <p style="margin-top: 10px">
              Nous sommes ravis de vous accueillir sur la plateforme ANaGeM
            </p>
            <p style="margin: 20px 0">
              Pour vous connecter, procédez comme suit :
            </p>
            <ul style="margin: 20px 0; padding-left: 40px;">
              <li style="margin-bottom: 10px;">Rendez-vous à l'adresse : e-paiement.anagem.bj</li>
              <li style="margin-bottom: 10px;">Cliquez sur le bouton « Se connecter avec Active Directory »</li>
            </ul>
            <p style="margin: 20px 0">
              Après avoir finalisé la connexion sur le portail du gouvernement, vous serez automatiquement redirigé et connecté à la plateforme de collecte des redevances de l'ANaGeM.
            </p>
          </div>
          <div style="margin-top: 20px; margin-bottom: 20px">
            <h3 style="font-size: 18px; width: 100%; text-align: start">
              Besoin d'aide ?
            </h3>
            <p style="margin-top: 5px">
              Contactez-nous par e-mail
              <a
                href="mailto:anagembenin@support.me"
                class="email"
                target="_blank"
                >anagembenin@support.me</a
              >
              , chat ou téléphone 98023415.
            </p>
          </div>

          <hr
            style="width: 100%; margin-top: 80px; border: 1px solid #c6d6ec"
          />
          <table style="width: 100%; padding-top: 20px">
            <tbody>
              <tr>
                <td>
                  <div style="text-align: center; padding: 10px">
                    <img
                      src="https://fniebzs.stripocdn.email/content/guids/CABINET_152857e18c42ac26270d49d9d31535951878abf50cc1d8949fbf361f6e87f84b/images/capture_decran_20240725_121046.png"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </table>
      </div>
    </div>
  </body>
</html>
`